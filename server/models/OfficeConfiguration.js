import mongoose from 'mongoose';
import { CONTENT_STATUSES } from '../utils/constants.js';

const officeConfigurationSchema = new mongoose.Schema(
    {
        seats: { type: Number, required: true, unique: true, min: 1, max: 10000 },
        label: { type: String, required: true, trim: true, maxlength: 100 },
        dropdownLabel: { type: String, trim: true, maxlength: 120, default: '' },
        badge: { type: String, trim: true, maxlength: 40, default: '' },
        isDefaultSelected: { type: Boolean, default: false },
        showInEnquiryForm: { type: Boolean, default: true },
        displayOrder: { type: Number, default: 0 },
        status: { type: String, enum: CONTENT_STATUSES, default: 'draft' },
        hasUnpublishedChanges: { type: Boolean, default: false },
        draftData: { type: mongoose.Schema.Types.Mixed, default: null },
        updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'AdminUser' },
        publishedAt: { type: Date },
    },
    { timestamps: true }
);

officeConfigurationSchema.index({ status: 1, displayOrder: 1 });

export default mongoose.model('OfficeConfiguration', officeConfigurationSchema);
