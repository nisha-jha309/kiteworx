import mongoose from 'mongoose';
import { UPLOAD_FOLDERS } from '../utils/constants.js';

const variantSchema = new mongoose.Schema(
    {
        storageKey: { type: String, required: true },
        width: { type: Number, required: true },
        height: { type: Number, required: true },
        sizeBytes: { type: Number, required: true },
    },
    { _id: false }
);

const mediaAssetSchema = new mongoose.Schema(
    {
        storageKey: { type: String, required: true, unique: true },
        variants: {
            thumb: { type: variantSchema, required: true },
            md: { type: variantSchema, required: true },
            lg: { type: variantSchema, required: true },
        },
        originalFilename: { type: String, required: true, trim: true, maxlength: 200 },
        folder: { type: String, enum: UPLOAD_FOLDERS, default: 'general', index: true },
        mimeType: { type: String, enum: ['image/webp', 'image/jpeg', 'image/png'], default: 'image/webp' },
        originalMimeType: { type: String, trim: true },
        sizeBytes: { type: Number, required: true },
        width: { type: Number, required: true },
        height: { type: Number, required: true },
        altText: { type: String, trim: true, maxlength: 200, default: '' },
        caption: { type: String, trim: true, maxlength: 300, default: '' },
        version: { type: Number, default: 1 },
        uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'AdminUser' },
    },
    { timestamps: true }
);

mediaAssetSchema.index({ folder: 1, createdAt: -1 });
mediaAssetSchema.index({ originalFilename: 'text', altText: 'text', caption: 'text' });

export default mongoose.model('MediaAsset', mediaAssetSchema);
