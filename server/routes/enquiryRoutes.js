// server/routes/enquiryRoutes.js
import express from 'express';
import { createEnquiry, getEnquiries, updateEnquiryStatus } from '../controllers/enquiryController.js';
import { enquiryLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();
router.post('/', enquiryLimiter, createEnquiry);
router.get('/', getEnquiries);
router.patch('/:id', updateEnquiryStatus);

export default router;