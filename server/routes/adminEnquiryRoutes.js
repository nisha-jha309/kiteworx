import express from 'express';
import {
    getEnquiries,
    updateEnquiryStatus,
    deleteEnquiry,
    exportEnquiriesCsv,
} from '../controllers/enquiryController.js';
import { requireAuth, requireAdmin, csrfProtect } from '../middleware/auth.js';
import { adminApiLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();
router.use(requireAuth, requireAdmin, adminApiLimiter, csrfProtect);

router.get('/export', exportEnquiriesCsv);
router.get('/', getEnquiries);
router.patch('/:id', updateEnquiryStatus);
router.delete('/:id', deleteEnquiry);

export default router;
