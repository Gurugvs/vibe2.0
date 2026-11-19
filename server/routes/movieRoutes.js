import express from 'express';
import {
  getMovies,
  getMovieById,
  createMovie,
  updateMovie,
  deleteMovie,
  autofillMovie,
  resolveStream,
  getMovieGenres
} from '../controllers/movieController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public route to get active movie genres/categories
router.get('/genres', getMovieGenres);

// Auto-fill movie metadata by title (Admin only)
router.get('/autofill', protect, authorize('admin', 'super_admin', 'content_manager'), autofillMovie);

// Resolve stream pages (e.g. onestream.today) to extract direct video stream URL
router.get('/resolve-stream', resolveStream);

router.route('/')
  .get(getMovies)
  .post(protect, authorize('admin', 'super_admin', 'content_manager'), createMovie);

router.route('/:id')
  .get(getMovieById)
  .put(protect, authorize('admin', 'super_admin', 'content_manager'), updateMovie)
  .delete(protect, authorize('admin', 'super_admin'), deleteMovie);

export default router;
