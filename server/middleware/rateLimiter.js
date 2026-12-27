import rateLimit from 'express-rate-limit';

export const enquiryLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5,
    message: { success: false, message: 'Too many tour requests. Please try again in 15 minutes.' },
});