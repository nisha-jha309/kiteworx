import mongoose from 'mongoose';

const contentRevisionSchema = new mongoose.Schema(
    {
        entityType: {
            type: String,
            required: true,
            enum: [
                'site_settings',
                'page_section',
                'workspace',
                'office_configuration',
                'amenity',
                'gallery_item',
                'faq',
            ],
        },
        entityId: { type: String, required: true },
        entityLabel: { type: String, default: '' },
        action: {
            type: String,
            enum: ['save_draft', 'publish', 'unpublish', 'restore'],
            required: true,
        },
        snapshot: { type: mongoose.Schema.Types.Mixed, required: true },
        createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'AdminUser' },
    },
    { timestamps: { createdAt: true, updatedAt: false } }
);

contentRevisionSchema.index({ entityType: 1, entityId: 1, createdAt: -1 });

export default mongoose.model('ContentRevision', contentRevisionSchema);
