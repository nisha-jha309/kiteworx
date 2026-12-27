// server/routes/galleryRoutes.js
import express from 'express';
import { getGalleryImages, addGalleryImage } from '../controllers/galleryController.js';
import { uploadGalleryImage } from '../middleware/uploadMiddleware.js';

const router = express.Router();
router.get('/', getGalleryImages);
router.post('/', uploadGalleryImage.single('image'), addGalleryImage);

export default router;