import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';
import { fileURLToPath } from 'url';
import connectDB from './config/db.js';
import enquiryRoutes from './routes/enquiryRoutes.js';
import { errorHandler } from './middleware/errorHandler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../.env') });
connectDB();

const app = express();

app.use(helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
});

// API Routes
app.use('/api/enquiries', enquiryRoutes);

// Serve built React frontend in production
if (process.env.NODE_ENV === 'production') {
    const clientDistPath = path.resolve(__dirname, '../client/dist');
    app.use(express.static(clientDistPath));
    app.get('/{*splat}', (req, res) => {
        res.sendFile(path.join(clientDistPath, 'index.html'));
    });
}

app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Kiteworx API running on port ${PORT}`));
