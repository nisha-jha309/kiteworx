import mongoose from 'mongoose';
import { CONTENT_STATUSES } from '../utils/constants.js';

const workspaceSchema = new mongoose.Schema(
    {
        slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
        title: { type: String, required: true, trim: true, maxlength: 80 },
        description: { type: String, required: true, trim: true, maxlength: 450 },
        imageMediaId: { type: mongoose.Schema.Types.ObjectId, ref: 'MediaAsset', default: null },
        imageAlt: { type: String, trim: true, maxlength: 200, default: '' },
        isFeaturedWide: { type: Boolean, default: false },
        displayOrder: { type: Number, default: 0 },
        status: { type: String, enum: CONTENT_STATUSES, default: 'draft' },
        hasUnpublishedChanges: { type: Boolean, default: false },
        draftData: { type: mongoose.Schema.Types.Mixed, default: null },
        updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'AdminUser' },
        publishedAt: { type: Date },
    },
    { timestamps: true }
);

workspaceSchema.index({ status: 1, displayOrder: 1 });
workspaceSchema.index({ imageMediaId: 1 });

export default mongoose.model('Workspace', workspaceSchema);
