import Enquiry from '../models/Enquiry.js';
import { sendEnquiryAlert } from '../utils/sendEmail.js';

export const createEnquiry = async (req, res, next) => {
    try {
        const enquiry = await Enquiry.create(req.body);
        try {
            await sendEnquiryAlert(enquiry);
        } catch (err) {
            console.error('Email alert failed:', err.message);
        }
        res.status(201).json({ success: true, data: enquiry, message: 'Tour request scheduled successfully.' });
    } catch (error) {
        res.status(400);
        next(error);
    }
};

export const getEnquiries = async (req, res, next) => {
    try {
        const enquiries = await Enquiry.find().sort({ createdAt: -1 });
        res.json({ success: true, count: enquiries.length, data: enquiries });
    } catch (error) {
        next(error);
    }
};

export const updateEnquiryStatus = async (req, res, next) => {
    try {
        const enquiry = await Enquiry.findByIdAndUpdate(
            req.params.id,
            { status: req.body.status },
            { new: true, runValidators: true }
        );
        if (!enquiry) {
            res.status(404);
            throw new Error('Enquiry not found');
        }
        res.json({ success: true, data: enquiry });
    } catch (error) {
        next(error);
    }
};