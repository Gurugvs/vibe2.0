import express from 'express';
import { getHomepageData } from '../controllers/homeController.js';
import { optionalAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/', optionalAuth, getHomepageData);

export default router;
