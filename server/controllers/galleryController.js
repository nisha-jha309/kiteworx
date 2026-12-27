import GalleryImage from '../models/GalleryImage.js';

export const getGalleryImages = async (req, res, next) => {
    try {
        const filter = req.query.category ? { category: req.query.category } : {};
        const images = await GalleryImage.find(filter).sort({ createdAt: -1 });
        res.json({ success: true, data: images });
    } catch (error) {
        next(error);
    }
};

export const addGalleryImage = async (req, res, next) => {
    try {
        if (!req.file) {
            res.status(400);
            throw new Error('Please upload an image file');
        }
        const image = await GalleryImage.create({
            title: req.body.title,
            category: req.body.category,
            imageUrl: `/uploads/gallery/${req.file.filename}`,
        });
        res.status(201).json({ success: true, data: image });
    } catch (error) {
        next(error);
    }
};