import express from 'express';
import { universalSearch, getSuggestions } from '../controllers/searchController.js';
import { optionalAuth } from '../middleware/auth.js';

const router = express.Router();

router.get('/', optionalAuth, universalSearch);
router.get('/suggestions', getSuggestions);

export default router;
