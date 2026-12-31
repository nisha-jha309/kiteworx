import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import crypto from 'crypto';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const NODE_ENV = process.env.NODE_ENV || 'development';
const isProd = NODE_ENV === 'production';

// Ephemeral dev fallback secret prevents boot crash locally without inventing a weak hardcoded credential.
// In production, JWT_SECRET MUST be explicitly provided in environment variables.
let jwtSecret = process.env.JWT_SECRET?.trim();
if (!jwtSecret) {
    if (isProd && !process.env.ALLOW_INSECURE_DEV) {
        console.warn('[config] WARNING: JWT_SECRET is not set. Protected admin authentication will fail closed until JWT_SECRET is configured.');
        jwtSecret = '';
    } else {
        jwtSecret = crypto.randomBytes(48).toString('hex');
    }
}

const parseOrigins = () => {
    const raw = process.env.ALLOWED_ORIGINS || process.env.CLIENT_URL || 'http://localhost:5173';
    return raw
        .split(',')
        .map((o) => o.trim().replace(/\/+$/, ''))
        .filter(Boolean);
};

// Always default UPLOAD_ROOT outside the app deployment/build directory
const defaultUploadRoot = path.resolve(__dirname, '../../../kiteworx-uploads');
const uploadRoot = process.env.UPLOAD_ROOT
    ? path.resolve(process.env.UPLOAD_ROOT)
    : defaultUploadRoot;

const isSameSiteNone =
    (process.env.COOKIE_SAMESITE || '').toLowerCase() === 'none';

export const env = {
    nodeEnv: NODE_ENV,
    isProd,
    isVercel: Boolean(process.env.VERCEL),
    port: Number(process.env.PORT) || 5000,
    mongoUri: process.env.MONGO_URI?.trim() || '',
    allowedOrigins: parseOrigins(),
    jwtSecret,
    jwtExpiresIn: process.env.JWT_EXPIRES_IN?.trim() || '8h',
    cookieSecure: process.env.COOKIE_SECURE
        ? process.env.COOKIE_SECURE === 'true'
        : isProd || isSameSiteNone,
    cookieSameSite: isSameSiteNone ? 'none' : (process.env.COOKIE_SAMESITE || 'lax'),
    cookieDomain: process.env.COOKIE_DOMAIN?.trim() || undefined,
    uploadRoot,
    publicMediaBaseUrl: (process.env.PUBLIC_MEDIA_BASE_URL || '/uploads').replace(/\/+$/, ''),
    maxUploadBytes: Number(process.env.MAX_UPLOAD_MB || 10) * 1024 * 1024,
    smtpHost: process.env.SMTP_HOST?.trim() || 'smtp.gmail.com',
    smtpPort: Number(process.env.SMTP_PORT) || 587,
    smtpUser: process.env.SMTP_USER?.trim() || '',
    smtpPass: process.env.SMTP_PASS?.replace(/\s+/g, '') || '',
    salesEmail: process.env.SALES_EMAIL?.trim() || '',
};

export const assertAuthConfig = () => {
    if (!env.jwtSecret || env.jwtSecret.length < 24) {
        const err = new Error('Server auth is not configured: JWT_SECRET (min 24 chars) is required.');
        err.statusCode = 500;
        err.code = 'AUTH_CONFIG_MISSING';
        throw err;
    }
};
