import express from 'express';
import { createEnquiry } from '../controllers/enquiryController.js';
import { enquiryLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

// ONLY public POST remains unauthenticated (validated + rate-limited + honeypot protected).
// GET, PATCH, DELETE, and CSV export live exclusively under protected /api/admin/enquiries.
router.post('/', enquiryLimiter, createEnquiry);

export default router;
