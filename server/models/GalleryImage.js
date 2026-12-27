import mongoose from 'mongoose';

const galleryImageSchema = new mongoose.Schema(
    {
        title: { type: String, required: true, trim: true },
        category: {
            type: String,
            enum: ['Reception', 'Open Workstations', 'Executive Cabins', 'Boardroom', 'Cafeteria', 'Exterior'],
            required: true,
        },
        imageUrl: { type: String, required: true }, // Local path: /uploads/gallery/filename.webp
    },
    { timestamps: true }
);

export default mongoose.model('GalleryImage', galleryImageSchema);