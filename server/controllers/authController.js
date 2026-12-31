import bcrypt from 'bcryptjs';
import AdminUser from '../models/AdminUser.js';
import { loginSchema, changePasswordSchema } from '../validators/authValidator.js';
import { setSessionCookie, clearSessionCookies, issueCsrfToken } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';

const MAX_FAILED_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000;

export const login = async (req, res, next) => {
    try {
        const { email, password } = loginSchema.parse(req.body);

        const admin = await AdminUser.findOne({ email }).select('+passwordHash');
        if (!admin || !admin.isActive) {
            throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
        }

        if (admin.lockUntil && admin.lockUntil.getTime() > Date.now()) {
            const mins = Math.ceil((admin.lockUntil.getTime() - Date.now()) / 60000);
            throw new AppError(`Account temporarily locked. Try again in ${mins} minute(s).`, 423, 'ACCOUNT_LOCKED');
        }

        const isMatch = await bcrypt.compare(password, admin.passwordHash);
        if (!isMatch) {
            admin.failedLoginAttempts = (admin.failedLoginAttempts || 0) + 1;
            if (admin.failedLoginAttempts >= MAX_FAILED_ATTEMPTS) {
                admin.lockUntil = new Date(Date.now() + LOCK_DURATION_MS);
            }
            await admin.save();
            throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
        }

        admin.failedLoginAttempts = 0;
        admin.lockUntil = undefined;
        admin.lastLoginAt = new Date();
        await admin.save();

        const { csrfToken } = setSessionCookie(res, admin);

        res.json({
            success: true,
            csrfToken,
            data: {
                id: String(admin._id),
                name: admin.name,
                email: admin.email,
                role: admin.role,
                lastLoginAt: admin.lastLoginAt,
            },
        });
    } catch (err) {
        next(err);
    }
};

export const logout = async (req, res) => {
    clearSessionCookies(res);
    res.json({ success: true, message: 'Signed out successfully.' });
};

export const getMe = async (req, res) => {
    // Re-issue CSRF cookie if missing (helps after page refresh on cross-domain setup)
    const csrfToken = req.cookies?.kwx_csrf_token || issueCsrfToken(res);
    res.json({
        success: true,
        csrfToken,
        data: {
            id: String(req.admin._id),
            name: req.admin.name,
            email: req.admin.email,
            role: req.admin.role,
            lastLoginAt: req.admin.lastLoginAt,
        },
    });
};

export const changePassword = async (req, res, next) => {
    try {
        const { currentPassword, newPassword } = changePasswordSchema.parse(req.body);
        const admin = await AdminUser.findById(req.admin._id).select('+passwordHash');
        if (!admin) throw new AppError('Account not found.', 404, 'NOT_FOUND');

        const isMatch = await bcrypt.compare(currentPassword, admin.passwordHash);
        if (!isMatch) {
            throw new AppError('Current password is incorrect.', 400, 'INVALID_PASSWORD');
        }

        const salt = await bcrypt.genSalt(12);
        admin.passwordHash = await bcrypt.hash(newPassword, salt);
        admin.tokenVersion = (admin.tokenVersion || 0) + 1; // Invalidate older sessions
        await admin.save();

        // Issue fresh cookie for current session
        const { csrfToken } = setSessionCookie(res, admin);

        res.json({
            success: true,
            csrfToken,
            message: 'Password updated successfully.',
        });
    } catch (err) {
        next(err);
    }
};
