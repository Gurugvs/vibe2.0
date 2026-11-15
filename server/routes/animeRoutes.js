import express from 'express';
import {
  getAnime,
  getAnimeById,
  createAnime,
  updateAnime,
  deleteAnime,
  autofillAnime
} from '../controllers/animeController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/autofill', protect, authorize('admin', 'super_admin', 'content_manager'), autofillAnime);

router.route('/')
  .get(getAnime)
  .post(protect, authorize('admin', 'super_admin', 'content_manager'), createAnime);

router.route('/:id')
  .get(getAnimeById)
  .put(protect, authorize('admin', 'super_admin', 'content_manager'), updateAnime)
  .delete(protect, authorize('admin', 'super_admin'), deleteAnime);

export default router;
