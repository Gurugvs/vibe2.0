import Movie from '../models/Movie.js';
import Category from '../models/Category.js';
import { logAdminActivity } from '../utils/logger.js';
import { fetchMovieMetadata, searchMovieCandidates } from '../utils/movieMetadata.js';
import { extractDirectStreamUrl } from '../utils/streamResolver.js';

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

    const directUrl = await extractDirectStreamUrl(url.trim());
    if (directUrl) {
      return res.json({
        success: true,
        directUrl,
        originalUrl: url
      });
    }

    res.json({
      success: false,
      message: 'Could not extract direct stream',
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

    if (all !== 'true') {
      if (isPublished !== undefined) {
        query.isPublished = isPublished === 'true';
      } else {
        query.isPublished = true;
      }
    } else if (isPublished !== undefined) {
      query.isPublished = isPublished === 'true';
    }

    if (genre && genre !== 'All') {
      query.genres = { $in: [new RegExp(genre, 'i')] };
    }

    if (studio && studio !== 'All') {
      query.studio = { $regex: studio, $options: 'i' };
    }

    if (universe && universe !== 'All') {
      query.universe = { $regex: universe, $options: 'i' };
    }

    if (series && series !== 'All') {
      query.series = { $regex: series, $options: 'i' };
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
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { director: { $regex: search, $options: 'i' } },
        { studio: { $regex: search, $options: 'i' } },
        { universe: { $regex: search, $options: 'i' } },
        { series: { $regex: search, $options: 'i' } },
        { cast: { $elemMatch: { $regex: search, $options: 'i' } } }
      ];
    }

    let sortOption = { createdAt: -1 };
    if (sort === 'rating') sortOption = { rating: -1 };
    if (sort === 'trending') sortOption = { views: -1, rating: -1 };
    if (sort === 'year') sortOption = { releaseYear: -1 };
    if (sort === 'title') sortOption = { title: 1 };

    const skip = (parseInt(page) - 1) * parseInt(limit);
    const total = await Movie.countDocuments(query);
    const movies = await Movie.find(query).sort(sortOption).skip(skip).limit(parseInt(limit));

    res.json({
      success: true,
      count: movies.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / parseInt(limit)),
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
    const movie = await Movie.findById(req.params.id);
    if (!movie) {
      return res.status(404).json({ success: false, message: 'Movie not found' });
    }

    // Increment views atomically
    movie.views = (movie.views || 0) + 1;
    await movie.save();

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
    const movie = await Movie.create(req.body);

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
    const movie = await Movie.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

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
    if (!movie) {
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
