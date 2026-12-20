import express from 'express';
import {
  getMovies,
  getMovieById,
  createMovie,
  updateMovie,
  deleteMovie,
  autofillMovie,
  searchMovieCandidatesController,
  resolveStream,
  getMovieGenres
} from '../controllers/movieController.js';
import { getMovieUniverses } from '../controllers/movieUniverseController.js';
import { protect, optionalAuth, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public route to get active universe bars
router.get('/universes', getMovieUniverses);

// Public route to get active movie genres/categories
router.get('/genres', getMovieGenres);

// Search IMDb / OMDb candidates for auto-fill selection (Admin only)
router.get('/search-imdb', protect, authorize('admin', 'super_admin', 'content_manager'), searchMovieCandidatesController);

// Auto-fill movie metadata by title or IMDb ID (Admin only)
router.get('/autofill', protect, authorize('admin', 'super_admin', 'content_manager'), autofillMovie);

// Resolve stream pages (e.g. onestream.today) to extract direct video stream URL (Authenticated users only)
router.get('/resolve-stream', protect, resolveStream);

router.route('/')
  .get(optionalAuth, getMovies)
  .post(protect, authorize('admin', 'super_admin', 'content_manager'), createMovie);

router.route('/:id')
  .get(optionalAuth, getMovieById)
  .put(protect, authorize('admin', 'super_admin', 'content_manager'), updateMovie)
  .delete(protect, authorize('admin', 'super_admin'), deleteMovie);

export default router;
