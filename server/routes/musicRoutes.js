import express from 'express';
import {
  getSongs,
  getSongById,
  getSongLyrics,
  getAlbums,
  getAlbumById,
  createAlbum,
  updateAlbum,
  deleteAlbum,
  addSongsToAlbum,
  removeSongFromAlbum,
  getArtists,
  createArtist,
  updateArtist,
  deleteArtist,
  createSong,
  updateSong,
  deleteSong,
  previewPlaylist,
  importPlaylist
} from '../controllers/musicController.js';
import { protect, optionalAuth, authorize } from '../middleware/auth.js';

const router = express.Router();

// Song routes
router.get('/songs', getSongs);
router.get('/songs/:id/lyrics', optionalAuth, getSongLyrics);
router.get('/songs/:id', optionalAuth, getSongById);
router.post('/songs', protect, authorize('admin', 'super_admin', 'content_manager'), createSong);
router.put('/songs/:id', protect, authorize('admin', 'super_admin', 'content_manager'), updateSong);
router.delete('/songs/:id', protect, authorize('admin', 'super_admin'), deleteSong);

// Album routes
router.get('/albums', getAlbums);
router.get('/albums/:id', getAlbumById);
router.post('/albums', protect, authorize('admin', 'super_admin', 'content_manager'), createAlbum);
router.put('/albums/:id', protect, authorize('admin', 'super_admin', 'content_manager'), updateAlbum);
router.delete('/albums/:id', protect, authorize('admin', 'super_admin'), deleteAlbum);
router.post('/albums/:id/songs', protect, authorize('admin', 'super_admin', 'content_manager'), addSongsToAlbum);
router.delete('/albums/:id/songs/:songId', protect, authorize('admin', 'super_admin', 'content_manager'), removeSongFromAlbum);

// Artists & Utility routes
router.get('/artists', getArtists);
router.post('/artists', protect, authorize('admin', 'super_admin', 'content_manager'), createArtist);
router.put('/artists/:id', protect, authorize('admin', 'super_admin', 'content_manager'), updateArtist);
router.delete('/artists/:id', protect, authorize('admin', 'super_admin'), deleteArtist);
router.post('/playlist-preview', protect, authorize('admin', 'super_admin', 'content_manager'), previewPlaylist);
router.post('/playlist-import', protect, authorize('admin', 'super_admin', 'content_manager'), importPlaylist);

export default router;
