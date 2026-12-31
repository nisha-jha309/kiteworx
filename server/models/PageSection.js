import mongoose from 'mongoose';
import { SECTION_KEYS } from '../utils/constants.js';

const pageSectionSchema = new mongoose.Schema(
    {
        sectionKey: { type: String, required: true, unique: true, enum: SECTION_KEYS },
        label: { type: String, required: true, trim: true },
        displayOrder: { type: Number, required: true, default: 0 },
        isVisible: { type: Boolean, default: true },
        hasUnpublishedChanges: { type: Boolean, default: false },
        draftData: { type: mongoose.Schema.Types.Mixed, required: true },
        publishedData: { type: mongoose.Schema.Types.Mixed, required: true },
        updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'AdminUser' },
        publishedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'AdminUser' },
        publishedAt: { type: Date },
    },
    { timestamps: true }
);

pageSectionSchema.index({ displayOrder: 1 });

export default mongoose.model('PageSection', pageSectionSchema);
