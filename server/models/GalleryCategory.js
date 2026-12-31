import mongoose from 'mongoose';

const galleryCategorySchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true, maxlength: 50 },
        slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
        displayOrder: { type: Number, default: 0 },
        isActive: { type: Boolean, default: true },
    },
    { timestamps: true }
);

galleryCategorySchema.index({ isActive: 1, displayOrder: 1 });

export default mongoose.model('GalleryCategory', galleryCategorySchema);
