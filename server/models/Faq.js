import mongoose from 'mongoose';
import { CONTENT_STATUSES } from '../utils/constants.js';

const faqSchema = new mongoose.Schema(
    {
        question: { type: String, required: true, trim: true, maxlength: 250 },
        answer: { type: String, required: true, trim: true, maxlength: 1500 },
        displayOrder: { type: Number, default: 0 },
        status: { type: String, enum: CONTENT_STATUSES, default: 'draft' },
        hasUnpublishedChanges: { type: Boolean, default: false },
        draftData: { type: mongoose.Schema.Types.Mixed, default: null },
        updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'AdminUser' },
        publishedAt: { type: Date },
    },
    { timestamps: true }
);

faqSchema.index({ status: 1, displayOrder: 1 });

export default mongoose.model('Faq', faqSchema);
