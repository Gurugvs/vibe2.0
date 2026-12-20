import Anime from '../models/Anime.js';
import { logAdminActivity } from '../utils/logger.js';
import { fetchAnimeMetadata, searchAnimeCandidates, fetchAnimeEpisodes } from '../utils/animeMetadata.js';
import { escapeRegex, pickFields, isAdminUser, parsePagination } from '../utils/security.js';

const ANIME_ALLOWED_FIELDS = [
  'title', 'altTitle', 'synopsis', 'releaseYear', 'status', 'genres',
  'posterUrl', 'backdropUrl', 'rating', 'totalEpisodes', 'seasons',
  'trailerUrl', 'episodeUrl', 'downloadUrl', 'isPublished', 'featured', 'trending'
];

// @desc    Auto-fill anime details by title
// @route   GET /api/anime/autofill
export const autofillAnime = async (req, res, next) => {
  try {
    const { title } = req.query;
    if (!title || !title.trim()) {
      return res.status(400).json({ success: false, message: 'Please enter an anime title to auto-fill details' });
    }

    const metadata = await fetchAnimeMetadata(title.trim());
    if (!metadata) {
      return res.status(404).json({ success: false, message: `Could not find anime details for "${title}". Please enter manually.` });
    }

    res.json({
      success: true,
      data: metadata
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Search all matching anime candidates by title for admin selection
// @route   GET /api/anime/search-candidates
export const searchAnimeOptions = async (req, res, next) => {
  try {
    const { title } = req.query;
    if (!title || !title.trim()) {
      return res.status(400).json({ success: false, message: 'Please enter an anime title to search' });
    }

    const candidates = await searchAnimeCandidates(title.trim());
    res.json({
      success: true,
      count: candidates.length,
      data: candidates
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Fetch canonical episode titles for an anime by title
// @route   GET /api/anime/episodes-metadata
export const getAnimeEpisodesMetadata = async (req, res, next) => {
  try {
    const { title, count = 25 } = req.query;
    if (!title || !title.trim()) {
      return res.status(400).json({ success: false, message: 'Anime title is required' });
    }

    const episodes = await fetchAnimeEpisodes(title.trim(), count);
    res.json({
      success: true,
      count: episodes.length,
      data: episodes
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all anime with filters & pagination
// @route   GET /api/anime
export const getAnime = async (req, res, next) => {
  try {
    const { genre, status, search, sort, page = 1, limit = 12, featured } = req.query;
    const query = { isPublished: true };

    if (genre && genre !== 'All') {
      query.genres = { $in: [new RegExp(escapeRegex(String(genre)), 'i')] };
    }

    if (status && status !== 'All') {
      query.status = status;
    }

    if (featured === 'true') {
      query.featured = true;
    }

    if (search) {
      const safeSearch = escapeRegex(String(search));
      query.$or = [
        { title: { $regex: safeSearch, $options: 'i' } },
        { altTitle: { $regex: safeSearch, $options: 'i' } },
        { synopsis: { $regex: safeSearch, $options: 'i' } }
      ];
    }

    let sortOption = { createdAt: -1 };
    if (sort === 'rating') sortOption = { rating: -1 };
    if (sort === 'trending') sortOption = { views: -1, rating: -1 };
    if (sort === 'episodes') sortOption = { totalEpisodes: -1 };
    if (sort === 'title') sortOption = { title: 1 };

    const { page: safePage, limit: safeLimit, skip } = parsePagination(page, limit, 12, 100);
    const total = await Anime.countDocuments(query);
    const animes = await Anime.find(query).sort(sortOption).skip(skip).limit(safeLimit);

    res.json({
      success: true,
      count: animes.length,
      total,
      page: safePage,
      pages: Math.ceil(total / safeLimit),
      data: animes
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single anime by ID
// @route   GET /api/anime/:id
export const getAnimeById = async (req, res, next) => {
  try {
    const existing = await Anime.findById(req.params.id);
    if (!existing || (!existing.isPublished && !isAdminUser(req.user))) {
      return res.status(404).json({ success: false, message: 'Anime not found' });
    }

    const anime = await Anime.findByIdAndUpdate(
      existing._id,
      { $inc: { views: 1 } },
      { new: true }
    );

    const related = await Anime.find({
      _id: { $ne: anime._id },
      isPublished: true,
      genres: { $in: anime.genres }
    }).limit(6);

    res.json({
      success: true,
      data: anime,
      related
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create anime (Admin)
// @route   POST /api/anime
export const createAnime = async (req, res, next) => {
  try {
    const data = pickFields(req.body, ANIME_ALLOWED_FIELDS);
    const epCount = parseInt(data.totalEpisodes) || 12;
    const epStream = data.episodeUrl || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4';
    const epDownload = data.downloadUrl || '';

    // If seasons array is missing or empty, generate default Season 1 episodes
    if (!data.seasons || data.seasons.length === 0) {
      const episodes = [];
      for (let i = 1; i <= epCount; i++) {
        episodes.push({
          episodeNumber: i,
          title: `Episode ${i}`,
          duration: '24 min',
          durationMinutes: 24,
          videoUrl: epStream,
          downloadUrl: epDownload,
          thumbnail: data.backdropUrl || '',
          synopsis: `Episode ${i} of ${data.title}`
        });
      }
      data.seasons = [{
        seasonNumber: 1,
        title: 'Season 1',
        episodes
      }];
    }

    const anime = await Anime.create(data);

    await logAdminActivity({
      adminId: req.user._id,
      action: 'CREATE_ANIME',
      targetType: 'Anime',
      targetId: anime._id,
      details: { title: anime.title },
      req
    });

    res.status(201).json({ success: true, data: anime });
  } catch (error) {
    next(error);
  }
};

// @desc    Update anime (Admin)
// @route   PUT /api/anime/:id
export const updateAnime = async (req, res, next) => {
  try {
    const anime = await Anime.findById(req.params.id);

    if (!anime) {
      return res.status(404).json({ success: false, message: 'Anime not found' });
    }

    const data = pickFields(req.body, ANIME_ALLOWED_FIELDS);

    // If specific seasons array was passed, use it directly and update totalEpisodes
    if (data.seasons && Array.isArray(data.seasons)) {
      anime.seasons = data.seasons;
      const count = data.seasons.reduce((acc, s) => acc + (s.episodes ? s.episodes.length : 0), 0);
      anime.totalEpisodes = count;
      delete data.seasons;
    } else if (data.episodeUrl || data.downloadUrl !== undefined) {
      // If only top-level default URLs were updated and seasons were not explicitly sent
      if (anime.seasons && anime.seasons.length > 0) {
        anime.seasons.forEach((season) => {
          season.episodes.forEach((ep) => {
            if (data.episodeUrl) ep.videoUrl = data.episodeUrl;
            if (data.downloadUrl !== undefined) ep.downloadUrl = data.downloadUrl;
          });
        });
      }
    }

    Object.assign(anime, data);
    await anime.save();

    await logAdminActivity({
      adminId: req.user._id,
      action: 'UPDATE_ANIME',
      targetType: 'Anime',
      targetId: anime._id,
      details: { title: anime.title },
      req
    });

    res.json({ success: true, data: anime });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete anime (Admin)
// @route   DELETE /api/anime/:id
export const deleteAnime = async (req, res, next) => {
  try {
    const anime = await Anime.findById(req.params.id);
    if (!anime || (!anime.isPublished && !isAdminUser(req.user))) {
      return res.status(404).json({ success: false, message: 'Anime not found' });
    }

    await anime.deleteOne();

    await logAdminActivity({
      adminId: req.user._id,
      action: 'DELETE_ANIME',
      targetType: 'Anime',
      targetId: req.params.id,
      details: { title: anime.title },
      req
    });

    res.json({ success: true, message: 'Anime deleted successfully' });
  } catch (error) {
    next(error);
  }
};
