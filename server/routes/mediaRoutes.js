import express from 'express';
import {
    listMedia,
    uploadMedia,
    updateMediaMetadata,
    replaceMediaFile,
    getMediaReferences,
    deleteMedia,
} from '../controllers/mediaController.js';
import { uploadSingleImage } from '../services/mediaStorage.js';
import { requireAuth, requireAdmin, csrfProtect } from '../middleware/auth.js';
import { uploadLimiter, adminApiLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();
router.use(requireAuth, requireAdmin, adminApiLimiter, csrfProtect);

router.get('/', listMedia);
router.post('/upload', uploadLimiter, uploadSingleImage, uploadMedia);
router.get('/:id/references', getMediaReferences);
router.put('/:id', updateMediaMetadata);
router.post('/:id/replace', uploadLimiter, uploadSingleImage, replaceMediaFile);
router.delete('/:id', deleteMedia);

export default router;
