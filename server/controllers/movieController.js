import Movie from '../models/Movie.js';
import Category from '../models/Category.js';
import { logAdminActivity } from '../utils/logger.js';
import { fetchMovieMetadata, searchMovieCandidates } from '../utils/movieMetadata.js';
import { inspectStreamUrl } from '../utils/streamResolver.js';
import { escapeRegex, pickFields, isAdminUser, parsePagination } from '../utils/security.js';

const MOVIE_ALLOWED_FIELDS = [
  'title', 'description', 'releaseYear', 'duration', 'durationMinutes', 'genres',
  'studio', 'universe', 'series', 'seriesOrder', 'contentType', 'seasons',
  'director', 'directorImage', 'directorRole', 'directorDetails', 'directorBio', 'cast', 'castMembers', 'crewMembers',
  'posterUrl', 'backdropUrl', 'screenshots', 'rating', 'ratingSource', 'trailerUrl', 'videoUrl',
  'downloadUrl', 'technicalSpecs', 'isPublished', 'featured', 'trending', 'imdbId'
];

// @desc    Get active movie genres/categories
// @route   GET /api/movies/genres
export const getMovieGenres = async (req, res, next) => {
  try {
    const genres = await Category.find({ type: 'movie', isActive: true }).sort({ order: 1, name: 1 });
    res.json({
      success: true,
      count: genres.length,
      data: genres
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Extract direct stream video URL from web stream portals (e.g. onestream.today)
// @route   GET /api/movies/resolve-stream?url=...
export const resolveStream = async (req, res, next) => {
  try {
    const { url } = req.query;
    if (!url || typeof url !== 'string') {
      return res.status(400).json({ success: false, message: 'URL query parameter is required' });
    }

    const { directUrl, canEmbed, isIframeEmbed, deadLink, statusCode } = await inspectStreamUrl(url.trim());
    if (deadLink) {
      return res.json({
        success: false,
        canEmbed: false,
        deadLink: true,
        statusCode: statusCode || 410,
        message: 'The external stream link returned 404/410 (file deleted or expired on host).',
        originalUrl: url
      });
    }
    if (directUrl) {
      return res.json({
        success: true,
        directUrl,
        canEmbed: true,
        isIframeEmbed: !!isIframeEmbed,
        originalUrl: url
      });
    }

    res.json({
      success: false,
      canEmbed,
      message: canEmbed
        ? 'Could not extract direct stream; portal allows embedding'
        : 'External site blocks in-app iframe embedding; open directly in a new tab',
      originalUrl: url
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Search IMDb / OMDb movie candidates for autocomplete / multi-choice selection
// @route   GET /api/movies/search-imdb
export const searchMovieCandidatesController = async (req, res, next) => {
  try {
    const { query, title } = req.query;
    const term = (query || title || '').trim();
    if (!term) {
      return res.status(400).json({ success: false, message: 'Please provide a search query' });
    }

    const results = await searchMovieCandidates(term);
    res.json({
      success: true,
      count: results.length,
      data: results
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Auto-fill movie details by title or IMDb ID
// @route   GET /api/movies/autofill
export const autofillMovie = async (req, res, next) => {
  try {
    const { title, imdbId } = req.query;
    const target = (imdbId || title || '').trim();
    if (!target) {
      return res.status(400).json({ success: false, message: 'Please enter a movie title or IMDb ID to auto-fill details' });
    }

    const metadata = await fetchMovieMetadata(target);
    if (!metadata) {
      return res.status(404).json({ success: false, message: `Could not find metadata for "${target}". Please enter manually.` });
    }

    res.json({
      success: true,
      data: metadata
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all movies with filters & pagination
// @route   GET /api/movies
export const getMovies = async (req, res, next) => {
  try {
    const { genre, studio, universe, series, contentType, search, sort, page = 1, limit = 12, featured, isPublished, all } = req.query;
    const query = {};

    const allowUnpublished = isAdminUser(req.user);
    if (allowUnpublished) {
      if (all !== 'true') {
        if (isPublished !== undefined) {
          query.isPublished = isPublished === 'true';
        } else {
          query.isPublished = true;
        }
      } else if (isPublished !== undefined) {
        query.isPublished = isPublished === 'true';
      }
    } else {
      query.isPublished = true;
    }

    if (genre && genre !== 'All') {
      query.genres = { $in: [new RegExp(escapeRegex(String(genre)), 'i')] };
    }

    if (studio && studio !== 'All') {
      query.studio = { $regex: escapeRegex(String(studio)), $options: 'i' };
    }

    if (universe && universe !== 'All') {
      query.universe = { $regex: escapeRegex(String(universe)), $options: 'i' };
    }

    if (series && series !== 'All') {
      query.series = { $regex: escapeRegex(String(series)), $options: 'i' };
    }

    if (contentType && contentType !== 'All') {
      query.contentType = contentType;
    }

    if (featured === 'true') {
      query.featured = true;
    } else if (featured === 'false') {
      query.featured = false;
    }

    if (search) {
      const safeSearch = escapeRegex(String(search));
      query.$or = [
        { title: { $regex: safeSearch, $options: 'i' } },
        { director: { $regex: safeSearch, $options: 'i' } },
        { studio: { $regex: safeSearch, $options: 'i' } },
        { universe: { $regex: safeSearch, $options: 'i' } },
        { series: { $regex: safeSearch, $options: 'i' } },
        { cast: { $elemMatch: { $regex: safeSearch, $options: 'i' } } }
      ];
    }

    let sortOption = { createdAt: -1 };
    if (sort === 'rating') sortOption = { rating: -1 };
    if (sort === 'trending') sortOption = { views: -1, rating: -1 };
    if (sort === 'year') sortOption = { releaseYear: -1 };
    if (sort === 'title') sortOption = { title: 1 };

    const { page: safePage, limit: safeLimit, skip } = parsePagination(page, limit, 12, 500);
    const total = await Movie.countDocuments(query);
    const movies = await Movie.find(query).sort(sortOption).skip(skip).limit(safeLimit);
    const featuredCount = allowUnpublished && all === 'true'
      ? await Movie.countDocuments({ featured: true })
      : undefined;

    res.json({
      success: true,
      count: movies.length,
      total,
      ...(featuredCount !== undefined ? { featuredCount } : {}),
      page: safePage,
      pages: Math.ceil(total / safeLimit),
      data: movies
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single movie by ID
// @route   GET /api/movies/:id
export const getMovieById = async (req, res, next) => {
  try {
    const existing = await Movie.findById(req.params.id);
    if (!existing || (!existing.isPublished && !isAdminUser(req.user))) {
      return res.status(404).json({ success: false, message: 'Movie not found' });
    }

    // Increment views atomically
    const movie = await Movie.findByIdAndUpdate(
      existing._id,
      { $inc: { views: 1 } },
      { new: true }
    );

    // Find similar movies by matching genres or actors
    let similar = await Movie.find({
      _id: { $ne: movie._id },
      isPublished: true,
      $or: [
        { genres: { $in: movie.genres || [] } },
        { director: movie.director },
        { cast: { $in: movie.cast || [] } }
      ]
    }).limit(12);

    // If matches are fewer than 12, backfill with top-rated and featured movies so the showcase is always completely filled
    if (similar.length < 12) {
      const existingIds = [movie._id, ...similar.map(m => m._id)];
      const backfill = await Movie.find({
        _id: { $nin: existingIds },
        isPublished: true
      })
        .sort({ rating: -1, views: -1 })
        .limit(12 - similar.length);
      similar = [...similar, ...backfill];
    }

    res.json({
      success: true,
      data: movie,
      similar
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new movie (Admin)
// @route   POST /api/movies
export const createMovie = async (req, res, next) => {
  try {
    const movie = await Movie.create(pickFields(req.body, MOVIE_ALLOWED_FIELDS));

    await logAdminActivity({
      adminId: req.user._id,
      action: 'CREATE_MOVIE',
      targetType: 'Movie',
      targetId: movie._id,
      details: { title: movie.title },
      req
    });

    res.status(201).json({ success: true, data: movie });
  } catch (error) {
    next(error);
  }
};

// @desc    Update movie (Admin)
// @route   PUT /api/movies/:id
export const updateMovie = async (req, res, next) => {
  try {
    const movie = await Movie.findByIdAndUpdate(
      req.params.id,
      pickFields(req.body, MOVIE_ALLOWED_FIELDS),
      {
        new: true,
        runValidators: true
      }
    );

    if (!movie) {
      return res.status(404).json({ success: false, message: 'Movie not found' });
    }

    await logAdminActivity({
      adminId: req.user._id,
      action: 'UPDATE_MOVIE',
      targetType: 'Movie',
      targetId: movie._id,
      details: { title: movie.title },
      req
    });

    res.json({ success: true, data: movie });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete movie (Admin)
// @route   DELETE /api/movies/:id
export const deleteMovie = async (req, res, next) => {
  try {
    const movie = await Movie.findById(req.params.id);
    if (!movie || (!movie.isPublished && !isAdminUser(req.user))) {
      return res.status(404).json({ success: false, message: 'Movie not found' });
    }

    await movie.deleteOne();

    await logAdminActivity({
      adminId: req.user._id,
      action: 'DELETE_MOVIE',
      targetType: 'Movie',
      targetId: req.params.id,
      details: { title: movie.title },
      req
    });

    res.json({ success: true, message: 'Movie deleted successfully' });
  } catch (error) {
    next(error);
  }
};
