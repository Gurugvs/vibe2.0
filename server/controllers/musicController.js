import Song from '../models/Song.js';
import Album from '../models/Album.js';
import Artist from '../models/Artist.js';
import PlaybackHistory from '../models/PlaybackHistory.js';
import { logAdminActivity } from '../utils/logger.js';
import { parseYouTubePlaylist } from '../utils/playlistParser.js';

// @desc    Get all songs
// @route   GET /api/music/songs
export const getSongs = async (req, res, next) => {
  try {
    const { genre, search, sort, page = 1, limit = 15, featured } = req.query;
    const query = { isPublished: true };

    if (genre && genre !== 'All') {
      query.genre = { $regex: new RegExp(`^${genre}$`, 'i') };
    }

    if (featured === 'true') {
      query.featured = true;
    }

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { artist: { $regex: search, $options: 'i' } },
        { album: { $regex: search, $options: 'i' } }
      ];
    }

    let sortOption = { createdAt: -1 };
    if (sort === 'plays' || sort === 'trending') sortOption = { plays: -1 };
    if (sort === 'title') sortOption = { title: 1 };

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Song.countDocuments(query);
    const songs = await Song.find(query).sort(sortOption).skip(skip).limit(parseInt(limit));

    res.json({
      success: true,
      count: songs.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
      data: songs
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single song & record play
// @route   GET /api/music/songs/:id
export const getSongById = async (req, res, next) => {
  try {
    const song = await Song.findById(req.params.id);
    if (!song) {
      return res.status(404).json({ success: false, message: 'Song not found' });
    }

    song.plays = (song.plays || 0) + 1;
    await song.save();

    if (req.user) {
      await PlaybackHistory.create({
        user: req.user._id,
        song: song._id
      });
    }

    res.json({ success: true, data: song });
  } catch (error) {
    next(error);
  }
};

// @desc    Get albums
// @route   GET /api/music/albums
export const getAlbums = async (req, res, next) => {
  try {
    const albums = await Album.find().populate('songs').limit(12);
    res.json({ success: true, data: albums });
  } catch (error) {
    next(error);
  }
};

// @desc    Get artists
// @route   GET /api/music/artists
export const getArtists = async (req, res, next) => {
  try {
    const artists = await Artist.find().sort({ monthlyListeners: -1 }).limit(12);
    res.json({ success: true, data: artists });
  } catch (error) {
    next(error);
  }
};

// @desc    Create song (Admin)
// @route   POST /api/music/songs
export const createSong = async (req, res, next) => {
  try {
    const song = await Song.create(req.body);

    await logAdminActivity({
      adminId: req.user._id,
      action: 'CREATE_SONG',
      targetType: 'Song',
      targetId: song._id,
      details: { title: song.title, artist: song.artist },
      req
    });

    res.status(201).json({ success: true, data: song });
  } catch (error) {
    next(error);
  }
};

// @desc    Update song (Admin)
// @route   PUT /api/music/songs/:id
export const updateSong = async (req, res, next) => {
  try {
    const song = await Song.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (!song) {
      return res.status(404).json({ success: false, message: 'Song not found' });
    }

    await logAdminActivity({
      adminId: req.user._id,
      action: 'UPDATE_SONG',
      targetType: 'Song',
      targetId: song._id,
      details: { title: song.title, artist: song.artist },
      req
    });

    res.json({ success: true, data: song });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete song (Admin)
// @route   DELETE /api/music/songs/:id
export const deleteSong = async (req, res, next) => {
  try {
    const song = await Song.findById(req.params.id);
    if (!song) {
      return res.status(404).json({ success: false, message: 'Song not found' });
    }

    await song.deleteOne();

    await logAdminActivity({
      adminId: req.user._id,
      action: 'DELETE_SONG',
      targetType: 'Song',
      targetId: req.params.id,
      details: { title: song.title, artist: song.artist },
      req
    });

    res.json({ success: true, message: 'Song deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Preview tracks from a Playlist URL (Admin)
// @route   POST /api/music/playlist-preview
export const previewPlaylist = async (req, res, next) => {
  try {
    const { playlistUrl, defaultGenre = 'Pop' } = req.body;
    if (!playlistUrl) {
      return res.status(400).json({ success: false, message: 'Please provide a playlist URL' });
    }

    const playlistData = await parseYouTubePlaylist(playlistUrl, defaultGenre);

    // Check which audioUrls already exist in Song collection
    const audioUrls = playlistData.tracks.map(t => t.audioUrl);
    const existingSongs = await Song.find({ audioUrl: { $in: audioUrls } }).select('audioUrl title');
    const existingMap = new Set(existingSongs.map(s => s.audioUrl));

    const tracksWithStatus = playlistData.tracks.map(t => ({
      ...t,
      alreadyExists: existingMap.has(t.audioUrl)
    }));

    res.json({
      success: true,
      playlistId: playlistData.playlistId,
      title: playlistData.title,
      totalFound: playlistData.trackCount,
      existingCount: existingSongs.length,
      tracks: tracksWithStatus
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

// @desc    Import playlist tracks into VIBE catalog (Admin)
// @route   POST /api/music/playlist-import
export const importPlaylist = async (req, res, next) => {
  try {
    const { playlistUrl, playlistTitle, defaultGenre = 'Pop', tracks = [] } = req.body;

    let tracksToProcess = tracks;

    // If tracks array not passed, fetch fresh from playlistUrl
    if (!tracksToProcess || tracksToProcess.length === 0) {
      if (!playlistUrl) {
        return res.status(400).json({ success: false, message: 'Please provide playlistUrl or tracks array' });
      }
      const parsed = await parseYouTubePlaylist(playlistUrl, defaultGenre);
      tracksToProcess = parsed.tracks;
    }

    if (tracksToProcess.length === 0) {
      return res.status(400).json({ success: false, message: 'No tracks found to import' });
    }

    // Filter out tracks that already exist in database
    const audioUrls = tracksToProcess.map(t => t.audioUrl).filter(Boolean);
    const existingSongs = await Song.find({ audioUrl: { $in: audioUrls } }).select('audioUrl');
    const existingSet = new Set(existingSongs.map(s => s.audioUrl));

    const newTracks = tracksToProcess
      .filter(t => !existingSet.has(t.audioUrl))
      .map(t => ({
        title: t.title?.trim() || 'Untitled Track',
        artist: t.artist?.trim() || 'Various Artists',
        album: t.album?.trim() || playlistTitle || 'Imported Playlist',
        duration: t.duration || '3:30',
        durationSeconds: t.durationSeconds || 210,
        audioUrl: t.audioUrl,
        coverUrl: t.coverUrl || 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80',
        genre: t.genre || defaultGenre || 'Pop',
        releaseYear: parseInt(t.releaseYear, 10) || new Date().getFullYear(),
        isPublished: t.isPublished !== false
      }));

    let inserted = [];
    if (newTracks.length > 0) {
      inserted = await Song.insertMany(newTracks, { ordered: false });
    }

    await logAdminActivity({
      adminId: req.user._id,
      action: 'IMPORT_PLAYLIST',
      targetType: 'Song',
      details: {
        playlistUrl,
        playlistTitle,
        importedCount: inserted.length,
        skippedCount: tracksToProcess.length - inserted.length
      },
      req
    });

    res.status(201).json({
      success: true,
      message: `Successfully imported ${inserted.length} tracks to VIBE catalog (${tracksToProcess.length - inserted.length} already existed).`,
      importedCount: inserted.length,
      skippedCount: tracksToProcess.length - inserted.length,
      data: inserted
    });
  } catch (error) {
    next(error);
  }
};
