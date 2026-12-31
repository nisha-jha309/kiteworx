import { ZodError } from 'zod';
import multer from 'multer';

export class AppError extends Error {
    constructor(message, statusCode = 400, code = 'BAD_REQUEST', details = undefined) {
        super(message);
        this.statusCode = statusCode;
        this.code = code;
        this.details = details;
    }
}

export const errorHandler = (err, req, res, next) => {
    if (res.headersSent) return next(err);

    if (err instanceof ZodError) {
        return res.status(400).json({
            success: false,
            code: 'VALIDATION_ERROR',
            message: err.issues[0]?.message || 'Invalid input data.',
            details: err.issues.map((issue) => ({
                path: issue.path.join('.'),
                message: issue.message,
            })),
        });
    }

    if (err instanceof multer.MulterError) {
        const isSize = err.code === 'LIMIT_FILE_SIZE';
        return res.status(isSize ? 413 : 400).json({
            success: false,
            code: err.code || 'UPLOAD_ERROR',
            message: isSize ? 'File exceeds the maximum allowed upload size.' : err.message,
        });
    }

    if (err.name === 'CastError') {
        return res.status(400).json({
            success: false,
            code: 'INVALID_ID',
            message: 'Invalid identifier provided.',
        });
    }

    if (err.name === 'ValidationError') {
        const firstMsg = Object.values(err.errors || {})[0]?.message;
        return res.status(400).json({
            success: false,
            code: 'VALIDATION_ERROR',
            message: firstMsg || 'Validation failed.',
        });
    }

    if (err.code === 11000) {
        const field = Object.keys(err.keyPattern || {})[0] || 'field';
        return res.status(409).json({
            success: false,
            code: 'DUPLICATE_KEY',
            message: `A record with this ${field} already exists.`,
        });
    }

    const statusCode = err.statusCode || (res.statusCode === 200 ? 500 : res.statusCode);
    const message = statusCode >= 500 && process.env.NODE_ENV === 'production'
        ? 'Internal Server Error'
        : (err.message || 'Internal Server Error');

    if (statusCode >= 500) {
        console.error('[API Error]', err);
    }

    return res.status(statusCode).json({
        success: false,
        code: err.code || (statusCode >= 500 ? 'INTERNAL_ERROR' : 'REQUEST_ERROR'),
        message,
        ...(err.details ? { details: err.details } : {}),
    });
};
