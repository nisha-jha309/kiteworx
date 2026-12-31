import mongoose from 'mongoose';
import { CONTENT_STATUSES } from '../utils/constants.js';

const galleryItemSchema = new mongoose.Schema(
    {
        title: { type: String, required: true, trim: true, maxlength: 100 },
        categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'GalleryCategory', required: true },
        imageMediaId: { type: mongoose.Schema.Types.ObjectId, ref: 'MediaAsset', default: null },
        imageAlt: { type: String, trim: true, maxlength: 200, default: '' },
        displayOrder: { type: Number, default: 0 },
        status: { type: String, enum: CONTENT_STATUSES, default: 'draft' },
        hasUnpublishedChanges: { type: Boolean, default: false },
        draftData: { type: mongoose.Schema.Types.Mixed, default: null },
        updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'AdminUser' },
        publishedAt: { type: Date },
    },
    { timestamps: true }
);

galleryItemSchema.index({ status: 1, categoryId: 1, displayOrder: 1 });
galleryItemSchema.index({ imageMediaId: 1 });

export default mongoose.model('GalleryItem', galleryItemSchema);
