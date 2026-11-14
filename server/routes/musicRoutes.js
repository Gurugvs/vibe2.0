import express from 'express';
import {
  getSongs,
  getSongById,
  getAlbums,
  getArtists,
  createSong,
  updateSong,
  deleteSong,
  previewPlaylist,
  importPlaylist
} from '../controllers/musicController.js';
import { protect, optionalAuth, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/songs', getSongs);
router.get('/songs/:id', optionalAuth, getSongById);
router.get('/albums', getAlbums);
router.get('/artists', getArtists);

router.post('/songs', protect, authorize('admin', 'super_admin', 'content_manager'), createSong);
router.post('/playlist-preview', protect, authorize('admin', 'super_admin', 'content_manager'), previewPlaylist);
router.post('/playlist-import', protect, authorize('admin', 'super_admin', 'content_manager'), importPlaylist);
router.put('/songs/:id', protect, authorize('admin', 'super_admin', 'content_manager'), updateSong);
router.delete('/songs/:id', protect, authorize('admin', 'super_admin'), deleteSong);

export default router;
