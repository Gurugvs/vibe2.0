import Game from '../models/Game.js';
import { logAdminActivity } from '../utils/logger.js';
import { fetchGameMetadata } from '../utils/gameMetadata.js';
import { escapeRegex, pickFields, isAdminUser, parsePagination } from '../utils/security.js';

const GAME_ALLOWED_FIELDS = [
  'title', 'description', 'genre', 'platform', 'rating', 'thumbnail', 'banner',
  'screenshots', 'developer', 'publisher', 'releaseYear', 'systemRequirements',
  'recommendedRequirements', 'launchUrl', 'downloadUrl', 'isEmbedded', 'gameType',
  'embedCode', 'trailerUrl', 'steamUrl', 'streamUrl', 'canIRunItUrl', 'featured', 'trending', 'isPublished'
];

// @desc    Auto-fill game details by title
// @route   GET /api/games/autofill
export const autofillGame = async (req, res, next) => {
  try {
    const { title } = req.query;
    if (!title || !title.trim()) {
      return res.status(400).json({ success: false, message: 'Please enter a game title to auto-fill details' });
    }

    const metadata = await fetchGameMetadata(title.trim());
    if (!metadata) {
      return res.status(404).json({ success: false, message: `Could not find game details for "${title}". Please enter manually.` });
    }

    res.json({
      success: true,
      data: metadata
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all games
// @route   GET /api/games
export const getGames = async (req, res, next) => {
  try {
    const { genre, platform, search, sort, page = 1, limit = 12, featured } = req.query;
    const query = { isPublished: true };

    if (genre && genre !== 'All') {
      query.genre = { $regex: new RegExp(`^${escapeRegex(String(genre))}$`, 'i') };
    }

    if (platform && platform !== 'All') {
      query.platform = { $in: [new RegExp(escapeRegex(String(platform)), 'i')] };
    }

    if (featured === 'true') {
      query.featured = true;
    }

    if (search) {
      const safeSearch = escapeRegex(String(search));
      query.$or = [
        { title: { $regex: safeSearch, $options: 'i' } },
        { developer: { $regex: safeSearch, $options: 'i' } },
        { description: { $regex: safeSearch, $options: 'i' } }
      ];
    }

    let sortOption = { createdAt: -1 };
    if (sort === 'rating') sortOption = { rating: -1 };
    if (sort === 'plays' || sort === 'trending') sortOption = { plays: -1, rating: -1 };
    if (sort === 'title') sortOption = { title: 1 };

    const { page: safePage, limit: safeLimit, skip } = parsePagination(page, limit, 12, 100);
    const total = await Game.countDocuments(query);
    const games = await Game.find(query).sort(sortOption).skip(skip).limit(safeLimit);

    res.json({
      success: true,
      count: games.length,
      total,
      page: safePage,
      pages: Math.ceil(total / safeLimit),
      data: games
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single game
// @route   GET /api/games/:id
export const getGameById = async (req, res, next) => {
  try {
    const existing = await Game.findById(req.params.id);
    if (!existing || (!existing.isPublished && !isAdminUser(req.user))) {
      return res.status(404).json({ success: false, message: 'Game not found' });
    }

    const game = await Game.findByIdAndUpdate(
      existing._id,
      { $inc: { plays: 1 } },
      { new: true }
    );

    // Find similar & recommended games
    const genreTokens = (game.genre || '')
      .split(/[,/|]+/)
      .map(g => g.trim())
      .filter(Boolean);

    const orClauses = [];
    if (genreTokens.length > 0) {
      orClauses.push({ genre: { $regex: new RegExp(genreTokens.map(escapeRegex).join('|'), 'i') } });
    }
    if (Array.isArray(game.platform) && game.platform.length > 0) {
      orClauses.push({ platform: { $in: game.platform } });
    }

    let similar = [];
    if (orClauses.length > 0) {
      similar = await Game.find({
        _id: { $ne: game._id },
        isPublished: true,
        $or: orClauses
      }).limit(6);
    }

    if (similar.length < 4) {
      const existingIds = [game._id, ...similar.map(s => s._id)];
      const fallbacks = await Game.find({
        _id: { $nin: existingIds },
        isPublished: true
      })
      .sort({ rating: -1, plays: -1, createdAt: -1 })
      .limit(6 - similar.length);

      similar = [...similar, ...fallbacks];
    }

    res.json({ success: true, data: game, similar });
  } catch (error) {
    next(error);
  }
};

// @desc    Create game (Admin)
// @route   POST /api/games
export const createGame = async (req, res, next) => {
  try {
    const game = await Game.create(pickFields(req.body, GAME_ALLOWED_FIELDS));

    await logAdminActivity({
      adminId: req.user._id,
      action: 'CREATE_GAME',
      targetType: 'Game',
      targetId: game._id,
      details: { title: game.title },
      req
    });

    res.status(201).json({ success: true, data: game });
  } catch (error) {
    next(error);
  }
};

// @desc    Update game (Admin)
// @route   PUT /api/games/:id
export const updateGame = async (req, res, next) => {
  try {
    const game = await Game.findByIdAndUpdate(
      req.params.id,
      pickFields(req.body, GAME_ALLOWED_FIELDS),
      {
        new: true,
        runValidators: true
      }
    );

    if (!game) {
      return res.status(404).json({ success: false, message: 'Game not found' });
    }

    await logAdminActivity({
      adminId: req.user._id,
      action: 'UPDATE_GAME',
      targetType: 'Game',
      targetId: game._id,
      details: { title: game.title },
      req
    });

    res.json({ success: true, data: game });
  } catch (error) {
    next(error);
  }
};

// @desc    Toggle featured spotlight for game (Admin)
// @route   PUT /api/games/:id/toggle-feature
export const toggleFeaturedGame = async (req, res, next) => {
  try {
    const game = await Game.findById(req.params.id);
    if (!game || (!game.isPublished && !isAdminUser(req.user))) {
      return res.status(404).json({ success: false, message: 'Game not found' });
    }
    const newFeaturedState = !game.featured;
    if (newFeaturedState) {
      // Set this one as primary spotlight
      await Game.updateMany({ _id: { $ne: game._id } }, { featured: false });
    }
    game.featured = newFeaturedState;
    await game.save();

    res.json({
      success: true,
      data: game,
      message: newFeaturedState ? `"${game.title}" set as Featured Spotlight!` : `"${game.title}" un-featured.`
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete game (Admin)
// @route   DELETE /api/games/:id
export const deleteGame = async (req, res, next) => {
  try {
    const game = await Game.findById(req.params.id);
    if (!game || (!game.isPublished && !isAdminUser(req.user))) {
      return res.status(404).json({ success: false, message: 'Game not found' });
    }

    await game.deleteOne();

    await logAdminActivity({
      adminId: req.user._id,
      action: 'DELETE_GAME',
      targetType: 'Game',
      targetId: req.params.id,
      details: { title: game.title },
      req
    });

    res.json({ success: true, message: 'Game deleted successfully' });
  } catch (error) {
    next(error);
  }
};
