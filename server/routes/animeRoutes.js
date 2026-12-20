import express from 'express';
import {
  getAnime,
  getAnimeById,
  createAnime,
  updateAnime,
  deleteAnime,
  autofillAnime,
  searchAnimeOptions,
  getAnimeEpisodesMetadata
} from '../controllers/animeController.js';
import { protect, optionalAuth, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/autofill', protect, authorize('admin', 'super_admin', 'content_manager'), autofillAnime);
router.get('/search-candidates', protect, authorize('admin', 'super_admin', 'content_manager'), searchAnimeOptions);
router.get('/episodes-metadata', protect, authorize('admin', 'super_admin', 'content_manager'), getAnimeEpisodesMetadata);

router.route('/')
  .get(getAnime)
  .post(protect, authorize('admin', 'super_admin', 'content_manager'), createAnime);

router.route('/:id')
  .get(optionalAuth, getAnimeById)
  .put(protect, authorize('admin', 'super_admin', 'content_manager'), updateAnime)
  .delete(protect, authorize('admin', 'super_admin'), deleteAnime);

export default router;
