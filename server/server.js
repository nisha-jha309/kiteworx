import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import path from 'path';
import { fileURLToPath } from 'url';
import { env } from './config/env.js';
import connectDB from './config/db.js';
import { ensureUploadRoot } from './services/mediaStorage.js';
import { sanitizeBody } from './middleware/sanitizeBody.js';
import { errorHandler } from './middleware/errorHandler.js';
import enquiryRoutes from './routes/enquiryRoutes.js';
import authRoutes from './routes/authRoutes.js';
import publicRoutes from './routes/publicRoutes.js';
import mediaRoutes from './routes/mediaRoutes.js';
import adminContentRoutes from './routes/adminContentRoutes.js';
import adminEnquiryRoutes from './routes/adminEnquiryRoutes.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Trust single reverse proxy (Nginx / Vercel) so rate limiting uses real client IP
app.set('trust proxy', 1);

app.use(
    helmet({
        contentSecurityPolicy: false,
        crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
);

app.use(
    cors({
        origin: (origin, callback) => {
            if (!origin) return callback(null, true); // Server-to-server / curl / same-origin
            const normalized = origin.replace(/\/+$/, '');
            if (env.allowedOrigins.includes(normalized)) {
                return callback(null, true);
            }
            return callback(new Error('Origin not allowed by CORS'));
        },
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'X-CSRF-Token'],
    })
);

app.use(cookieParser());
app.use(express.json({ limit: '1mb' }));
app.use(sanitizeBody);

// Serve persistent uploaded images safely (in production Nginx serves /uploads/ directly for speed)
app.use(
    '/uploads',
    express.static(env.uploadRoot, {
        fallthrough: true,
        maxAge: '365d',
        immutable: true,
        setHeaders: (res) => {
            res.setHeader('X-Content-Type-Options', 'nosniff');
            res.setHeader('Content-Disposition', 'inline');
        },
    })
);
// Prevent missing media files from falling through to the SPA index.html catch-all
app.use('/uploads', (req, res) => {
    res.status(404).type('text/plain').send('Not Found');
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
});

// Ensure MongoDB connection before handling API routes (serverless-safe)
app.use('/api', async (req, res, next) => {
    try {
        await connectDB();
        next();
    } catch (error) {
        next(error);
    }
});

// Public API Routes
app.use('/api/public', publicRoutes);
app.use('/api/enquiries', enquiryRoutes);

// Auth & Protected Admin API Routes
app.use('/api/auth', authRoutes);
app.use('/api/admin/media', mediaRoutes);
app.use('/api/admin/enquiries', adminEnquiryRoutes);
app.use('/api/admin', adminContentRoutes);

// Serve built React frontend in non-Vercel production (e.g. VPS full-stack mode)
if (env.isProd && !env.isVercel) {
    const clientDistPath = path.resolve(__dirname, '../client/dist');
    app.use(
        express.static(clientDistPath, {
            index: false,
            setHeaders: (res, filePath) => {
                if (filePath.includes(`${path.sep}assets${path.sep}`)) {
                    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
                }
            },
        })
    );
    app.get('/{*splat}', (req, res) => {
        res.setHeader('Cache-Control', 'no-cache');
        res.sendFile(path.join(clientDistPath, 'index.html'));
    });
}

app.use(errorHandler);

if (!env.isVercel && !process.env.SKIP_AUTO_LISTEN) {
    Promise.all([connectDB(), ensureUploadRoot()])
        .then(() => {
            app.listen(env.port, () => {
                console.log(`Kiteworx API running on port ${env.port}`);
                console.log(`Persistent uploads dir: ${env.uploadRoot}`);
            });
        })
        .catch((err) => {
            console.error('Server startup failed:', err.message);
            process.exit(1);
        });
}

export default app;
