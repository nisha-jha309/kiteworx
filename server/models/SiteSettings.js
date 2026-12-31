import mongoose from 'mongoose';

const siteSettingsSchema = new mongoose.Schema(
    {
        key: { type: String, required: true, unique: true, default: 'global' },
        contentVersion: { type: Number, default: 1 },
        hasUnpublishedChanges: { type: Boolean, default: false },
        draftData: { type: mongoose.Schema.Types.Mixed, required: true },
        publishedData: { type: mongoose.Schema.Types.Mixed, required: true },
        updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'AdminUser' },
        publishedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'AdminUser' },
        publishedAt: { type: Date },
    },
    { timestamps: true }
);

export default mongoose.model('SiteSettings', siteSettingsSchema);
