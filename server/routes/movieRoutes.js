import express from 'express';
import {
  getMovies,
  getMovieById,
  createMovie,
  updateMovie,
  deleteMovie
} from '../controllers/movieController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .get(getMovies)
  .post(protect, authorize('admin', 'super_admin', 'content_manager'), createMovie);

router.route('/:id')
  .get(getMovieById)
  .put(protect, authorize('admin', 'super_admin', 'content_manager'), updateMovie)
  .delete(protect, authorize('admin', 'super_admin'), deleteMovie);

export default router;
