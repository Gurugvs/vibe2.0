import UserLibrary from '../models/UserLibrary.js';
import Playlist from '../models/Playlist.js';
import WatchHistory from '../models/WatchHistory.js';
import PlaybackHistory from '../models/PlaybackHistory.js';
import Movie from '../models/Movie.js';
import Anime from '../models/Anime.js';
import Song from '../models/Song.js';
import Game from '../models/Game.js';

// @desc    Get user personal library grouped by section
// @route   GET /api/library
export const getUserLibrary = async (req, res, next) => {
  try {
    const items = await UserLibrary.find({ user: req.user._id }).sort({ addedAt: -1 });

    const movieIds = items.filter(i => i.itemType === 'movie').map(i => i.itemId);
    const animeIds = items.filter(i => i.itemType === 'anime').map(i => i.itemId);
    const songIds = items.filter(i => i.itemType === 'song').map(i => i.itemId);
    const gameIds = items.filter(i => i.itemType === 'game').map(i => i.itemId);

    const [movies, anime, songs, games] = await Promise.all([
      Movie.find({ _id: { $in: movieIds } }),
      Anime.find({ _id: { $in: animeIds } }),
      Song.find({ _id: { $in: songIds } }),
      Game.find({ _id: { $in: gameIds } })
    ]);

    res.json({
      success: true,
      data: {
        movies,
        anime,
        songs,
        games,
        total: items.length
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add item to library
// @route   POST /api/library
export const addToLibrary = async (req, res, next) => {
  try {
    const { itemType, itemId } = req.body;

    if (!itemType || !itemId) {
      return res.status(400).json({ success: false, message: 'itemType and itemId are required' });
    }

    const modelMap = {
      movie: 'Movie',
      anime: 'Anime',
      song: 'Song',
      game: 'Game'
    };

    const itemRefModel = modelMap[itemType];
    if (!itemRefModel) {
      return res.status(400).json({ success: false, message: 'Invalid itemType' });
    }

    const existing = await UserLibrary.findOne({
      user: req.user._id,
      itemType,
      itemId
    });

    if (existing) {
      return res.json({ success: true, message: 'Already in library', data: existing });
    }

    const item = await UserLibrary.create({
      user: req.user._id,
      itemType,
      itemId,
      itemRefModel
    });

    res.status(201).json({ success: true, message: 'Saved to library', data: item });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove item from library
// @route   DELETE /api/library/:itemType/:itemId
export const removeFromLibrary = async (req, res, next) => {
  try {
    const { itemType, itemId } = req.params;

    await UserLibrary.findOneAndDelete({
      user: req.user._id,
      itemType,
      itemId
    });

    res.json({ success: true, message: 'Removed from library' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user playlists
// @route   GET /api/library/playlists
export const getPlaylists = async (req, res, next) => {
  try {
    const playlists = await Playlist.find({ user: req.user._id })
      .populate('songs')
      .sort({ updatedAt: -1 });

    res.json({ success: true, data: playlists });
  } catch (error) {
    next(error);
  }
};

// @desc    Create playlist
// @route   POST /api/library/playlists
export const createPlaylist = async (req, res, next) => {
  try {
    const { title, description, coverUrl, songs } = req.body;

    if (!title) {
      return res.status(400).json({ success: false, message: 'Playlist title is required' });
    }

    const playlist = await Playlist.create({
      user: req.user._id,
      title,
      description,
      coverUrl: coverUrl || undefined,
      songs: songs || []
    });

    res.status(201).json({ success: true, data: playlist });
  } catch (error) {
    next(error);
  }
};

// @desc    Add / Remove song from playlist
// @route   PUT /api/library/playlists/:id
export const updatePlaylist = async (req, res, next) => {
  try {
    const playlist = await Playlist.findOne({ _id: req.params.id, user: req.user._id });
    if (!playlist) {
      return res.status(404).json({ success: false, message: 'Playlist not found or not owned by you' });
    }

    const { title, description, songId, action } = req.body;

    if (title) playlist.title = title;
    if (description !== undefined) playlist.description = description;

    if (songId) {
      if (action === 'remove') {
        playlist.songs = playlist.songs.filter(s => s.toString() !== songId);
      } else {
        if (!playlist.songs.some(s => s.toString() === songId)) {
          playlist.songs.push(songId);
        }
      }
    }

    await playlist.save();
    const updated = await Playlist.findById(playlist._id).populate('songs');

    res.json({ success: true, data: updated });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete playlist
// @route   DELETE /api/library/playlists/:id
export const deletePlaylist = async (req, res, next) => {
  try {
    const playlist = await Playlist.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!playlist) {
      return res.status(404).json({ success: false, message: 'Playlist not found' });
    }
    res.json({ success: true, message: 'Playlist deleted' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get watch history & continue watching
// @route   GET /api/library/continue-watching
export const getContinueWatching = async (req, res, next) => {
  try {
    const history = await WatchHistory.find({
      user: req.user._id,
      itemType: { $in: ['movie', 'anime', 'song'] },
      completed: false
    })
      .sort({ lastWatchedAt: -1 })
      .limit(10);

    const populated = await Promise.all(
      history.map(async (item) => {
        let content = null;
        if (item.itemType === 'movie') {
          content = await Movie.findById(item.itemId);
        } else if (item.itemType === 'anime') {
          content = await Anime.findById(item.itemId);
        } else if (item.itemType === 'song') {
          content = await Song.findById(item.itemId);
        }
        return {
          ...item.toObject(),
          content
        };
      })
    );

    res.json({ success: true, data: populated.filter(p => p.content !== null) });
  } catch (error) {
    next(error);
  }
};

// @desc    Save playback progress (continue watching update)
// @route   POST /api/library/progress
export const updateProgress = async (req, res, next) => {
  try {
    const { itemType, itemId, progressSeconds, durationSeconds, seasonNumber, episodeNumber } = req.body;

    // Disallow games in watch progress - only movies, anime, and music
    if (!['movie', 'anime', 'song'].includes(itemType)) {
      return res.status(400).json({ success: false, message: 'Only movies, anime, and music can be tracked in continue watching' });
    }

    const modelMap = {
      movie: 'Movie',
      anime: 'Anime',
      song: 'Song'
    };

    const itemRefModel = modelMap[itemType] || 'Movie';
    const completed = durationSeconds > 0 && progressSeconds >= durationSeconds * 0.9;

    const entry = await WatchHistory.findOneAndUpdate(
      { user: req.user._id, itemType, itemId },
      {
        progressSeconds,
        durationSeconds,
        seasonNumber: seasonNumber || 1,
        episodeNumber: episodeNumber || 1,
        completed,
        lastWatchedAt: Date.now(),
        itemRefModel
      },
      { upsert: true, new: true }
    );

    res.json({ success: true, data: entry });
  } catch (error) {
    next(error);
  }
};

// @desc    Get recently played tracks
// @route   GET /api/library/recently-played
export const getRecentlyPlayed = async (req, res, next) => {
  try {
    const plays = await PlaybackHistory.find({ user: req.user._id })
      .sort({ playedAt: -1 })
      .populate('song')
      .limit(12);

    res.json({ success: true, data: plays.map(p => p.song).filter(Boolean) });
  } catch (error) {
    next(error);
  }
};
