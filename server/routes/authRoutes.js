import express from 'express';
import { login, logout, getMe, changePassword } from '../controllers/authController.js';
import { requireAuth, csrfProtect } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

router.post('/login', authLimiter, login);
router.post('/logout', logout);
router.get('/me', requireAuth, getMe);
router.post('/change-password', requireAuth, csrfProtect, changePassword);

export default router;
