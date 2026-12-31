import express from 'express';
import { getPublicSite } from '../controllers/publicController.js';

const router = express.Router();
router.get('/site', getPublicSite);

export default router;
