import express from 'express';
import {
  getUserLibrary,
  addToLibrary,
  removeFromLibrary,
  getPlaylists,
  createPlaylist,
  updatePlaylist,
  deletePlaylist,
  getContinueWatching,
  updateProgress,
  getRecentlyPlayed
} from '../controllers/libraryController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getUserLibrary)
  .post(addToLibrary);

router.delete('/:itemType/:itemId', removeFromLibrary);

router.route('/playlists')
  .get(getPlaylists)
  .post(createPlaylist);

router.route('/playlists/:id')
  .put(updatePlaylist)
  .delete(deletePlaylist);

router.get('/continue-watching', getContinueWatching);
router.post('/progress', updateProgress);
router.get('/recently-played', getRecentlyPlayed);

export default router;
