import mongoose from 'mongoose';
import { ENQUIRY_STATUSES } from '../utils/constants.js';

const enquirySchema = new mongoose.Schema(
    {
        fullName: { type: String, required: [true, 'Full name is required'], trim: true, maxlength: 120 },
        companyName: { type: String, trim: true, maxlength: 120, default: '' },
        mobileNumber: { type: String, required: [true, 'Mobile number is required'], trim: true, maxlength: 25 },
        email: {
            type: String,
            required: [true, 'Email is required'],
            lowercase: true,
            trim: true,
            maxlength: 160,
        },
        workstationsRequired: { type: String, required: [true, 'Workstation count is required'], trim: true, maxlength: 40 },
        preferredMoveInDate: { type: Date },
        additionalRequirements: { type: String, trim: true, maxlength: 1000, default: '' },
        status: {
            type: String,
            enum: ENQUIRY_STATUSES,
            default: 'new',
        },
        adminNotes: { type: String, trim: true, maxlength: 1500, default: '' },
        updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'AdminUser' },
    },
    { timestamps: true }
);

enquirySchema.index({ status: 1, createdAt: -1 });
enquirySchema.index({ email: 1 });

export default mongoose.model('Enquiry', enquirySchema);
