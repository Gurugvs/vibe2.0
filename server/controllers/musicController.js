import Song from '../models/Song.js';
import Album from '../models/Album.js';
import Artist from '../models/Artist.js';
import PlaybackHistory from '../models/PlaybackHistory.js';
import WatchHistory from '../models/WatchHistory.js';
import { logAdminActivity } from '../utils/logger.js';
import { parseYouTubePlaylist } from '../utils/playlistParser.js';
import { fetchAutoLyrics } from '../utils/lyricsResolver.js';
import { escapeRegex, pickFields, isAdminUser, parsePagination } from '../utils/security.js';

const SONG_ALLOWED_FIELDS = [
  'title', 'artist', 'album', 'albumId', 'duration', 'durationSeconds',
  'audioUrl', 'coverUrl', 'genre', 'releaseYear', 'lyrics',
  'featured', 'trending', 'isPublished'
];

// @desc    Get all songs
// @route   GET /api/music/songs
export const getSongs = async (req, res, next) => {
  try {
    const { genre, search, sort, page = 1, limit = 15, featured } = req.query;
    const query = { isPublished: true };

    if (genre && genre !== 'All') {
      query.genre = { $regex: new RegExp(`^${escapeRegex(String(genre))}$`, 'i') };
    }

    if (featured === 'true') {
      query.featured = true;
    }

    if (search) {
      const safeSearch = escapeRegex(String(search));
      query.$or = [
        { title: { $regex: safeSearch, $options: 'i' } },
        { artist: { $regex: safeSearch, $options: 'i' } },
        { album: { $regex: safeSearch, $options: 'i' } }
      ];
    }

    let sortOption = { createdAt: -1 };
    if (sort === 'plays' || sort === 'trending') sortOption = { plays: -1 };
    if (sort === 'title') sortOption = { title: 1 };

    const { page: safePage, limit: safeLimit, skip } = parsePagination(page, limit, 15, 100);
    const total = await Song.countDocuments(query);
    const songs = await Song.find(query).sort(sortOption).skip(skip).limit(safeLimit);

    res.json({
      success: true,
      count: songs.length,
      total,
      page: safePage,
      pages: Math.ceil(total / safeLimit),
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
    const existing = await Song.findById(req.params.id);
    if (!existing || (!existing.isPublished && !isAdminUser(req.user))) {
      return res.status(404).json({ success: false, message: 'Song not found' });
    }

    const song = await Song.findByIdAndUpdate(
      existing._id,
      { $inc: { plays: 1 } },
      { new: true }
    );

    if (req.user) {
      await PlaybackHistory.create({
        user: req.user._id,
        song: song._id
      });

      // Also record in watch/listen history without clobbering existing playback progress
      await WatchHistory.findOneAndUpdate(
        { user: req.user._id, itemType: 'song', itemId: song._id },
        {
          $set: {
            durationSeconds: song.durationSeconds || 210,
            lastWatchedAt: Date.now(),
            itemRefModel: 'Song'
          },
          $setOnInsert: {
            progressSeconds: 0,
            completed: false
          }
        },
        { upsert: true, new: true }
      );
    }

    res.json({ success: true, data: song });
  } catch (error) {
    next(error);
  }
};

// @desc    Auto-fetch & cache song lyrics if missing
// @route   GET /api/music/songs/:id/lyrics
export const getSongLyrics = async (req, res, next) => {
  try {
    const song = await Song.findById(req.params.id);
    if (!song || (!song.isPublished && !isAdminUser(req.user))) {
      return res.status(404).json({ success: false, message: 'Song not found' });
    }

    if (song.lyrics && song.lyrics.trim()) {
      return res.json({ success: true, lyrics: song.lyrics, cached: true });
    }

    const fetched = await fetchAutoLyrics(song.title, song.artist);
    if (fetched) {
      song.lyrics = fetched;
      await song.save();
      return res.json({ success: true, lyrics: fetched, cached: false });
    }

    res.json({ success: false, lyrics: '', message: 'Lyrics not found for this track' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get albums
// @route   GET /api/music/albums
export const getAlbums = async (req, res, next) => {
  try {
    const { search, genre } = req.query;
    const query = {};

    if (genre && genre !== 'All') {
      query.genre = { $regex: new RegExp(`^${escapeRegex(String(genre))}$`, 'i') };
    }

    if (search) {
      const safeSearch = escapeRegex(String(search));
      query.$or = [
        { title: { $regex: safeSearch, $options: 'i' } },
        { artist: { $regex: safeSearch, $options: 'i' } },
        { description: { $regex: safeSearch, $options: 'i' } }
      ];
    }

    const albums = await Album.find(query)
      .populate({
        path: 'songs',
        select: 'title artist duration durationSeconds coverUrl audioUrl plays album releaseYear genre isPublished'
      })
      .sort({ createdAt: -1 })
      .limit(100);

    res.json({ success: true, count: albums.length, data: albums });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single album by ID
// @route   GET /api/music/albums/:id
export const getAlbumById = async (req, res, next) => {
  try {
    const album = await Album.findById(req.params.id).populate('songs');
    if (!album) {
      return res.status(404).json({ success: false, message: 'Album not found' });
    }
    res.json({ success: true, data: album });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new album (Admin)
// @route   POST /api/music/albums
export const createAlbum = async (req, res, next) => {
  try {
    const { title, artist, coverUrl, releaseYear, genre, description, songs = [] } = req.body;

    if (!title || !artist || !coverUrl) {
      return res.status(400).json({ success: false, message: 'Please provide title, artist, and coverUrl' });
    }

    const songIds = Array.isArray(songs) ? songs : [];

    const album = await Album.create({
      title: title.trim(),
      artist: artist.trim(),
      coverUrl: coverUrl.trim(),
      releaseYear: parseInt(releaseYear, 10) || new Date().getFullYear(),
      genre: genre || 'Pop',
      description: description || '',
      songs: songIds
    });

    // If initial songs were selected, update their album fields
    if (songIds.length > 0) {
      await Song.updateMany(
        { _id: { $in: songIds } },
        { album: album.title, albumId: album._id }
      );
    }

    await logAdminActivity({
      adminId: req.user._id,
      action: 'CREATE_ALBUM',
      targetType: 'Album',
      targetId: album._id,
      details: { title: album.title, artist: album.artist, trackCount: songIds.length },
      req
    });

    const populated = await Album.findById(album._id).populate('songs');
    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Update album (Admin)
// @route   PUT /api/music/albums/:id
export const updateAlbum = async (req, res, next) => {
  try {
    const { title, artist, coverUrl, releaseYear, genre, description, songs } = req.body;
    const album = await Album.findById(req.params.id);

    if (!album) {
      return res.status(404).json({ success: false, message: 'Album not found' });
    }

    const oldTitle = album.title;
    if (title) album.title = title.trim();
    if (artist) album.artist = artist.trim();
    if (coverUrl) album.coverUrl = coverUrl.trim();
    if (releaseYear !== undefined) album.releaseYear = parseInt(releaseYear, 10) || album.releaseYear;
    if (genre) album.genre = genre;
    if (description !== undefined) album.description = description;
    if (Array.isArray(songs)) album.songs = songs;

    await album.save();

    // If songs array was updated, sync all attached songs
    if (Array.isArray(songs)) {
      await Song.updateMany(
        { _id: { $in: album.songs } },
        { album: album.title, albumId: album._id }
      );
    }

    // If album title changed, sync all songs that belong to this album
    if (title && title.trim() !== oldTitle) {
      await Song.updateMany(
        { albumId: album._id },
        { album: album.title }
      );
    }

    await logAdminActivity({
      adminId: req.user._id,
      action: 'UPDATE_ALBUM',
      targetType: 'Album',
      targetId: album._id,
      details: { title: album.title, artist: album.artist },
      req
    });

    const populated = await Album.findById(album._id).populate('songs');
    res.json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete album (Admin)
// @route   DELETE /api/music/albums/:id
export const deleteAlbum = async (req, res, next) => {
  try {
    const album = await Album.findById(req.params.id);
    if (!album) {
      return res.status(404).json({ success: false, message: 'Album not found' });
    }

    // Detach songs linked to this album
    await Song.updateMany(
      { albumId: album._id },
      { $unset: { albumId: 1 }, album: 'Single' }
    );

    await album.deleteOne();

    await logAdminActivity({
      adminId: req.user._id,
      action: 'DELETE_ALBUM',
      targetType: 'Album',
      targetId: req.params.id,
      details: { title: album.title, artist: album.artist },
      req
    });

    res.json({ success: true, message: 'Album deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Add songs to an existing album (Admin)
// @route   POST /api/music/albums/:id/songs
export const addSongsToAlbum = async (req, res, next) => {
  try {
    const { songIds } = req.body;
    if (!songIds || !Array.isArray(songIds) || songIds.length === 0) {
      return res.status(400).json({ success: false, message: 'Please provide songIds array' });
    }

    const album = await Album.findById(req.params.id);
    if (!album) {
      return res.status(404).json({ success: false, message: 'Album not found' });
    }

    // Append songs without duplicates
    songIds.forEach(sid => {
      if (!album.songs.some(s => s.toString() === sid.toString())) {
        album.songs.push(sid);
      }
    });
    await album.save();

    // Update songs with album details
    await Song.updateMany(
      { _id: { $in: songIds } },
      { album: album.title, albumId: album._id }
    );

    await logAdminActivity({
      adminId: req.user._id,
      action: 'ADD_SONGS_TO_ALBUM',
      targetType: 'Album',
      targetId: album._id,
      details: { title: album.title, addedCount: songIds.length },
      req
    });

    const populated = await Album.findById(album._id).populate('songs');
    res.json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove a song from an album (Admin)
// @route   DELETE /api/music/albums/:id/songs/:songId
export const removeSongFromAlbum = async (req, res, next) => {
  try {
    const { id, songId } = req.params;
    const album = await Album.findById(id);

    if (!album) {
      return res.status(404).json({ success: false, message: 'Album not found' });
    }

    album.songs = album.songs.filter(s => s.toString() !== songId.toString());
    await album.save();

    // Detach song
    await Song.findByIdAndUpdate(songId, {
      $unset: { albumId: 1 },
      album: 'Single'
    });

    await logAdminActivity({
      adminId: req.user._id,
      action: 'REMOVE_SONG_FROM_ALBUM',
      targetType: 'Album',
      targetId: album._id,
      details: { title: album.title, removedSongId: songId },
      req
    });

    const populated = await Album.findById(album._id).populate('songs');
    res.json({ success: true, data: populated });
  } catch (error) {
    next(error);
  }
};

// @desc    Get artists
// @route   GET /api/music/artists
export const getArtists = async (req, res, next) => {
  try {
    const artists = await Artist.find().sort({ monthlyListeners: -1, createdAt: -1 }).limit(24);
    res.json({ success: true, data: artists });
  } catch (error) {
    next(error);
  }
};

// @desc    Create featured artist (Admin)
// @route   POST /api/music/artists
export const createArtist = async (req, res, next) => {
  try {
    const { name, avatarUrl, bannerUrl = '', bio = '', genres = [], monthlyListeners = 1200000 } = req.body;
    if (!name || !avatarUrl) {
      return res.status(400).json({ success: false, message: 'Please provide artist name and avatarUrl' });
    }

    const parsedGenres = Array.isArray(genres)
      ? genres.map(g => String(g).trim()).filter(Boolean)
      : String(genres || '').split(',').map(g => g.trim()).filter(Boolean);

    const artist = await Artist.create({
      name: String(name).trim(),
      avatarUrl: String(avatarUrl).trim(),
      bannerUrl: String(bannerUrl || '').trim(),
      bio: String(bio || '').trim(),
      genres: parsedGenres,
      monthlyListeners: Number(monthlyListeners) || 0
    });

    await logAdminActivity({
      userId: req.user._id,
      action: 'CREATE',
      targetType: 'music',
      targetId: artist._id,
      details: { type: 'artist', name: artist.name }
    });

    res.status(201).json({ success: true, data: artist });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(400).json({ success: false, message: 'An artist with this name already exists' });
    }
    next(error);
  }
};

// @desc    Update featured artist (Admin)
// @route   PUT /api/music/artists/:id
export const updateArtist = async (req, res, next) => {
  try {
    const artist = await Artist.findById(req.params.id);
    if (!artist) {
      return res.status(404).json({ success: false, message: 'Artist not found' });
    }

    const { name, avatarUrl, bannerUrl, bio, genres, monthlyListeners } = req.body;
    if (name !== undefined) artist.name = String(name).trim();
    if (avatarUrl !== undefined) artist.avatarUrl = String(avatarUrl).trim();
    if (bannerUrl !== undefined) artist.bannerUrl = String(bannerUrl).trim();
    if (bio !== undefined) artist.bio = String(bio).trim();
    if (monthlyListeners !== undefined) artist.monthlyListeners = Number(monthlyListeners) || 0;
    if (genres !== undefined) {
      artist.genres = Array.isArray(genres)
        ? genres.map(g => String(g).trim()).filter(Boolean)
        : String(genres || '').split(',').map(g => g.trim()).filter(Boolean);
    }

    await artist.save();

    await logAdminActivity({
      userId: req.user._id,
      action: 'UPDATE',
      targetType: 'music',
      targetId: artist._id,
      details: { type: 'artist', name: artist.name }
    });

    res.json({ success: true, data: artist });
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(400).json({ success: false, message: 'An artist with this name already exists' });
    }
    next(error);
  }
};

// @desc    Delete featured artist (Admin)
// @route   DELETE /api/music/artists/:id
export const deleteArtist = async (req, res, next) => {
  try {
    const artist = await Artist.findById(req.params.id);
    if (!artist) {
      return res.status(404).json({ success: false, message: 'Artist not found' });
    }

    await artist.deleteOne();

    await logAdminActivity({
      userId: req.user._id,
      action: 'DELETE',
      targetType: 'music',
      targetId: artist._id,
      details: { type: 'artist', name: artist.name }
    });

    res.json({ success: true, message: 'Artist deleted' });
  } catch (error) {
    next(error);
  }
};

// @desc    Create song (Admin)
// @route   POST /api/music/songs
export const createSong = async (req, res, next) => {
  try {
    const songData = pickFields(req.body, SONG_ALLOWED_FIELDS);

    // If albumId or album name is provided, link them
    if (songData.albumId) {
      const albumDoc = await Album.findById(songData.albumId);
      if (albumDoc) {
        songData.album = albumDoc.title;
      }
    } else if (songData.album && songData.album !== 'Single') {
      const albumDoc = await Album.findOne({
        title: { $regex: new RegExp(`^${escapeRegex(String(songData.album).trim())}$`, 'i') }
      });
      if (albumDoc) {
        songData.albumId = albumDoc._id;
        songData.album = albumDoc.title;
      }
    }

    const song = await Song.create(songData);

    // If attached to an album, ensure song is in album.songs
    if (song.albumId) {
      await Album.findByIdAndUpdate(song.albumId, {
        $addToSet: { songs: song._id }
      });
    }

    await logAdminActivity({
      adminId: req.user._id,
      action: 'CREATE_SONG',
      targetType: 'Song',
      targetId: song._id,
      details: { title: song.title, artist: song.artist, album: song.album },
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
    const songData = pickFields(req.body, SONG_ALLOWED_FIELDS);

    if (songData.albumId) {
      const albumDoc = await Album.findById(songData.albumId);
      if (albumDoc) {
        songData.album = albumDoc.title;
      }
    } else if (songData.album && songData.album !== 'Single') {
      const albumDoc = await Album.findOne({
        title: { $regex: new RegExp(`^${escapeRegex(String(songData.album).trim())}$`, 'i') }
      });
      if (albumDoc) {
        songData.albumId = albumDoc._id;
        songData.album = albumDoc.title;
      }
    }

    const oldSong = await Song.findById(req.params.id);
    if (!oldSong) {
      return res.status(404).json({ success: false, message: 'Song not found' });
    }

    const song = await Song.findByIdAndUpdate(req.params.id, songData, {
      new: true,
      runValidators: true
    });

    // If album changed, update both albums' songs lists
    if (oldSong.albumId && oldSong.albumId.toString() !== song.albumId?.toString()) {
      await Album.findByIdAndUpdate(oldSong.albumId, {
        $pull: { songs: oldSong._id }
      });
    }
    if (song.albumId) {
      await Album.findByIdAndUpdate(song.albumId, {
        $addToSet: { songs: song._id }
      });
    }

    await logAdminActivity({
      adminId: req.user._id,
      action: 'UPDATE_SONG',
      targetType: 'Song',
      targetId: song._id,
      details: { title: song.title, artist: song.artist, album: song.album },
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
    if (!song || (!song.isPublished && !isAdminUser(req.user))) {
      return res.status(404).json({ success: false, message: 'Song not found' });
    }

    if (song.albumId) {
      await Album.findByIdAndUpdate(song.albumId, {
        $pull: { songs: song._id }
      });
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
