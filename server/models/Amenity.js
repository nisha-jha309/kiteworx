import mongoose from 'mongoose';
import { ALLOWED_ICON_KEYS, CONTENT_STATUSES } from '../utils/constants.js';

const amenitySchema = new mongoose.Schema(
    {
        title: { type: String, required: true, trim: true, maxlength: 80 },
        iconKey: { type: String, required: true, enum: ALLOWED_ICON_KEYS, default: 'CheckCircle' },
        displayOrder: { type: Number, default: 0 },
        status: { type: String, enum: CONTENT_STATUSES, default: 'draft' },
        hasUnpublishedChanges: { type: Boolean, default: false },
        draftData: { type: mongoose.Schema.Types.Mixed, default: null },
        updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'AdminUser' },
        publishedAt: { type: Date },
    },
    { timestamps: true }
);

amenitySchema.index({ status: 1, displayOrder: 1 });

export default mongoose.model('Amenity', amenitySchema);
