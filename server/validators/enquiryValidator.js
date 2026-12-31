import { z } from 'zod';
import { ENQUIRY_STATUSES } from '../utils/constants.js';

export const createEnquirySchema = z.object({
    fullName: z.string().trim().min(2, 'Full name is required.').max(120),
    companyName: z.string().trim().max(120).optional().default(''),
    mobileNumber: z
        .string()
        .trim()
        .min(7, 'Please enter a valid mobile number.')
        .max(25)
        .regex(/^[+\d][\d\s\-()]{6,24}$/, 'Please enter a valid mobile number.'),
    email: z.string().trim().toLowerCase().email('Please enter a valid email address.').max(160),
    workstationsRequired: z.string().trim().min(1, 'Workstation count is required.').max(40),
    preferredMoveInDate: z
        .string()
        .trim()
        .nullable()
        .optional()
        .transform((val) => {
            if (!val) return undefined;
            const parsed = new Date(val);
            return Number.isNaN(parsed.getTime()) ? undefined : parsed;
        }),
    additionalRequirements: z.string().trim().max(1000).optional().default(''),
    // Anti-spam honeypot field (hidden from real users)
    website: z.string().optional().default(''),
});

export const updateEnquiryAdminSchema = z.object({
    status: z.enum(ENQUIRY_STATUSES).optional(),
    adminNotes: z.string().trim().max(1500).optional(),
}).refine((val) => val.status !== undefined || val.adminNotes !== undefined, {
    message: 'Provide status or adminNotes to update.',
});
