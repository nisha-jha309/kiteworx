import { stripDangerousKeys } from '../utils/sanitize.js';

// Express 5 safe sanitizer: sanitizes req.body only (never mutates read-only req.query getter).
export const sanitizeBody = (req, res, next) => {
    if (req.body && typeof req.body === 'object') {
        req.body = stripDangerousKeys(req.body);
    }
    next();
};
