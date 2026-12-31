import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import AdminUser from '../models/AdminUser.js';
import { env, assertAuthConfig } from '../config/env.js';
import { AUTH_COOKIE_NAME, CSRF_COOKIE_NAME } from '../utils/constants.js';
import { AppError } from './errorHandler.js';

export const issueCsrfToken = (res) => {
    const token = crypto.randomBytes(32).toString('hex');
    res.cookie(CSRF_COOKIE_NAME, token, {
        httpOnly: false, // Must be readable by admin SPA to send back in X-CSRF-Token header
        secure: env.cookieSecure,
        sameSite: env.cookieSameSite,
        domain: env.cookieDomain,
        path: '/',
        maxAge: 24 * 60 * 60 * 1000,
    });
    return token;
};

export const setSessionCookie = (res, adminUser) => {
    assertAuthConfig();
    const token = jwt.sign(
        {
            sub: String(adminUser._id),
            role: adminUser.role,
            tv: adminUser.tokenVersion || 0,
            purpose: 'admin_session',
        },
        env.jwtSecret,
        { expiresIn: env.jwtExpiresIn }
    );

    res.cookie(AUTH_COOKIE_NAME, token, {
        httpOnly: true,
        secure: env.cookieSecure,
        sameSite: env.cookieSameSite,
        domain: env.cookieDomain,
        path: '/',
        maxAge: 8 * 60 * 60 * 1000,
    });
    const csrfToken = issueCsrfToken(res);
    return { token, csrfToken };
};

export const clearSessionCookies = (res) => {
    const opts = {
        secure: env.cookieSecure,
        sameSite: env.cookieSameSite,
        domain: env.cookieDomain,
        path: '/',
    };
    res.clearCookie(AUTH_COOKIE_NAME, { ...opts, httpOnly: true });
    res.clearCookie(CSRF_COOKIE_NAME, { ...opts, httpOnly: false });
};

const safeEqual = (a, b) => {
    if (typeof a !== 'string' || typeof b !== 'string') return false;
    const bufA = Buffer.from(a);
    const bufB = Buffer.from(b);
    if (bufA.length !== bufB.length) return false;
    return crypto.timingSafeEqual(bufA, bufB);
};

export const requireAuth = async (req, res, next) => {
    try {
        assertAuthConfig();
        const token = req.cookies?.[AUTH_COOKIE_NAME];
        if (!token) {
            throw new AppError('Authentication required.', 401, 'UNAUTHENTICATED');
        }

        let payload;
        try {
            payload = jwt.verify(token, env.jwtSecret);
        } catch {
            clearSessionCookies(res);
            throw new AppError('Session expired or invalid. Please sign in again.', 401, 'SESSION_INVALID');
        }

        if (payload.purpose !== 'admin_session' || !payload.sub) {
            throw new AppError('Invalid session token.', 401, 'SESSION_INVALID');
        }

        const admin = await AdminUser.findById(payload.sub).select('-passwordHash');
        if (!admin || !admin.isActive) {
            clearSessionCookies(res);
            throw new AppError('Account is unavailable.', 401, 'ACCOUNT_INACTIVE');
        }

        if ((admin.tokenVersion || 0) !== (payload.tv || 0)) {
            clearSessionCookies(res);
            throw new AppError('Session was invalidated. Please sign in again.', 401, 'SESSION_REVOKED');
        }

        req.admin = admin;
        next();
    } catch (err) {
        next(err);
    }
};

export const requireAdmin = (req, res, next) => {
    if (!req.admin || req.admin.role !== 'admin') {
        return next(new AppError('Admin authorization required.', 403, 'FORBIDDEN'));
    }
    return next();
};

// Double-submit cookie CSRF protection + Origin check for state-changing authenticated requests
export const csrfProtect = (req, res, next) => {
    const safeMethods = ['GET', 'HEAD', 'OPTIONS'];
    if (safeMethods.includes(req.method)) return next();

    const origin = req.get('Origin');
    if (origin) {
        const normalizedOrigin = origin.replace(/\/+$/, '');
        if (!env.allowedOrigins.includes(normalizedOrigin)) {
            return next(new AppError('Cross-origin request blocked.', 403, 'ORIGIN_BLOCKED'));
        }
    }

    const cookieToken = req.cookies?.[CSRF_COOKIE_NAME];
    const headerToken = req.get('X-CSRF-Token');

    if (!cookieToken || !headerToken || !safeEqual(cookieToken, headerToken)) {
        return next(new AppError('Invalid or missing CSRF token.', 403, 'CSRF_INVALID'));
    }

    return next();
};

export const issuePreviewToken = (adminId) => {
    assertAuthConfig();
    return jwt.sign(
        { sub: String(adminId), purpose: 'cms_preview' },
        env.jwtSecret,
        { expiresIn: '10m' }
    );
};

export const verifyPreviewToken = (token) => {
    if (!token || !env.jwtSecret) return null;
    try {
        const payload = jwt.verify(token, env.jwtSecret);
        return payload?.purpose === 'cms_preview' ? payload : null;
    } catch {
        return null;
    }
};
