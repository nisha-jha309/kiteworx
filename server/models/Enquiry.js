import mongoose from 'mongoose';

const enquirySchema = new mongoose.Schema(
    {
        fullName: { type: String, required: [true, 'Full name is required'], trim: true },
        companyName: { type: String, trim: true, default: '' },
        mobileNumber: { type: String, required: [true, 'Mobile number is required'], trim: true },
        email: { type: String, required: [true, 'Email is required'], lowercase: true, trim: true },
        workstationsRequired: { type: String, required: [true, 'Workstation count is required'] },
        preferredMoveInDate: { type: Date },
        additionalRequirements: { type: String, trim: true, maxlength: 1000 },
        status: {
            type: String,
            enum: ['new', 'contacted', 'tour_scheduled', 'closed'],
            default: 'new',
        },
    },
    { timestamps: true }
);

export default mongoose.model('Enquiry', enquirySchema);