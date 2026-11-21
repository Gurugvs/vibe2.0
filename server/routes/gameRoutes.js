import express from 'express';
import {
  getGames,
  getGameById,
  createGame,
  updateGame,
  deleteGame,
  autofillGame,
  toggleFeaturedGame
} from '../controllers/gameController.js';
import { protect, optionalAuth, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/autofill', protect, authorize('admin', 'super_admin', 'content_manager'), autofillGame);

router.put('/:id/toggle-feature', protect, authorize('admin', 'super_admin', 'content_manager'), toggleFeaturedGame);

router.route('/')
  .get(getGames)
  .post(protect, authorize('admin', 'super_admin', 'content_manager'), createGame);

router.route('/:id')
  .get(optionalAuth, getGameById)
  .put(protect, authorize('admin', 'super_admin', 'content_manager'), updateGame)
  .delete(protect, authorize('admin', 'super_admin'), deleteGame);

export default router;
