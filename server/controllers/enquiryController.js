import Enquiry from '../models/Enquiry.js';
import OfficeConfiguration from '../models/OfficeConfiguration.js';
import { createEnquirySchema, updateEnquiryAdminSchema } from '../validators/enquiryValidator.js';
import { sendEnquiryAlert } from '../utils/sendEmail.js';
import { csvEscape } from '../utils/sanitize.js';
import { ENQUIRY_STATUSES } from '../utils/constants.js';
import { AppError } from '../middleware/errorHandler.js';

export const createEnquiry = async (req, res, next) => {
    try {
        const parsed = createEnquirySchema.parse(req.body);

        // Silent honeypot rejection for bots
        if (parsed.website && parsed.website.length > 0) {
            return res.status(201).json({
                success: true,
                message: 'Tour request scheduled successfully.',
            });
        }

        // Validate workstation selection against published configurations when present (+ 'Custom')
        let workstationValue = parsed.workstationsRequired;
        if (workstationValue !== 'Custom') {
            const configs = await OfficeConfiguration.find({
                status: 'published',
                showInEnquiryForm: true,
            })
                .select('seats')
                .lean();
            if (configs.length > 0) {
                const allowed = new Set(configs.map((c) => String(c.seats)));
                if (!allowed.has(workstationValue)) {
                    workstationValue = parsed.workstationsRequired;
                }
            }
        }

        const enquiry = await Enquiry.create({
            fullName: parsed.fullName,
            companyName: parsed.companyName,
            mobileNumber: parsed.mobileNumber,
            email: parsed.email,
            workstationsRequired: workstationValue,
            preferredMoveInDate: parsed.preferredMoveInDate,
            additionalRequirements: parsed.additionalRequirements,
            status: 'new', // Force initial status — prevents mass assignment
        });

        try {
            await sendEnquiryAlert(enquiry);
        } catch (err) {
            console.error('Email alert failed:', err.message);
        }

        res.status(201).json({
            success: true,
            data: { id: String(enquiry._id) },
            message: 'Tour request scheduled successfully.',
        });
    } catch (error) {
        next(error);
    }
};

export const getEnquiries = async (req, res, next) => {
    try {
        const statusFilter =
            typeof req.query.status === 'string' && ENQUIRY_STATUSES.includes(req.query.status)
                ? req.query.status
                : undefined;
        const search = typeof req.query.search === 'string' ? req.query.search.trim().slice(0, 80) : '';
        const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
        const limit = Math.min(100, Math.max(1, Number.parseInt(req.query.limit, 10) || 20));
        const sort = req.query.sort === 'oldest' ? { createdAt: 1 } : { createdAt: -1 };

        const query = {};
        if (statusFilter) query.status = statusFilter;
        if (search) {
            const escaped = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            query.$or = [
                { fullName: { $regex: escaped, $options: 'i' } },
                { companyName: { $regex: escaped, $options: 'i' } },
                { email: { $regex: escaped, $options: 'i' } },
                { mobileNumber: { $regex: escaped, $options: 'i' } },
            ];
        }

        const [enquiries, total, countsAgg] = await Promise.all([
            Enquiry.find(query).sort(sort).skip((page - 1) * limit).limit(limit).lean(),
            Enquiry.countDocuments(query),
            Enquiry.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
        ]);

        const statusCounts = { new: 0, contacted: 0, tour_scheduled: 0, closed: 0 };
        for (const row of countsAgg) {
            if (row._id in statusCounts) statusCounts[row._id] = row.count;
        }

        res.json({
            success: true,
            count: enquiries.length,
            data: enquiries,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.max(1, Math.ceil(total / limit)),
            },
            statusCounts,
        });
    } catch (error) {
        next(error);
    }
};

export const updateEnquiryStatus = async (req, res, next) => {
    try {
        const parsed = updateEnquiryAdminSchema.parse(req.body);
        const update = { updatedBy: req.admin._id };
        if (parsed.status !== undefined) update.status = parsed.status;
        if (parsed.adminNotes !== undefined) update.adminNotes = parsed.adminNotes;

        const enquiry = await Enquiry.findByIdAndUpdate(req.params.id, update, {
            new: true,
            runValidators: true,
        });
        if (!enquiry) {
            throw new AppError('Enquiry not found.', 404, 'NOT_FOUND');
        }
        res.json({ success: true, data: enquiry, message: 'Enquiry updated.' });
    } catch (error) {
        next(error);
    }
};

export const deleteEnquiry = async (req, res, next) => {
    try {
        const enquiry = await Enquiry.findByIdAndDelete(req.params.id);
        if (!enquiry) throw new AppError('Enquiry not found.', 404, 'NOT_FOUND');
        res.json({ success: true, message: 'Enquiry deleted.' });
    } catch (error) {
        next(error);
    }
};

export const exportEnquiriesCsv = async (req, res, next) => {
    try {
        const statusFilter =
            typeof req.query.status === 'string' && ENQUIRY_STATUSES.includes(req.query.status)
                ? req.query.status
                : undefined;
        const query = statusFilter ? { status: statusFilter } : {};
        const rows = await Enquiry.find(query).sort({ createdAt: -1 }).lean();

        const header = [
            'Submitted At',
            'Full Name',
            'Company',
            'Mobile',
            'Email',
            'Workstations',
            'Preferred Move-In',
            'Status',
            'Additional Requirements',
            'Admin Notes',
        ].map(csvEscape).join(',');

        const lines = rows.map((r) => [
            r.createdAt ? new Date(r.createdAt).toISOString() : '',
            r.fullName,
            r.companyName,
            r.mobileNumber,
            r.email,
            r.workstationsRequired,
            r.preferredMoveInDate ? new Date(r.preferredMoveInDate).toISOString().slice(0, 10) : '',
            r.status,
            r.additionalRequirements,
            r.adminNotes,
        ].map(csvEscape).join(','));

        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', 'attachment; filename="kiteworx-enquiries.csv"');
        res.send([header, ...lines].join('\r\n'));
    } catch (error) {
        next(error);
    }
};
