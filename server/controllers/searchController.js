import Movie from '../models/Movie.js';
import Anime from '../models/Anime.js';
import Song from '../models/Song.js';
import Artist from '../models/Artist.js';
import Game from '../models/Game.js';
import SearchHistory from '../models/SearchHistory.js';
import { escapeRegex } from '../utils/security.js';

// @desc    Universal search across movies, anime, music, games
// @route   GET /api/search
export const universalSearch = async (req, res, next) => {
  try {
    const { q, category } = req.query;

    if (!q || q.trim() === '') {
      return res.json({
        success: true,
        data: {
          movies: [],
          anime: [],
          music: [],
          games: []
        }
      });
    }

    const regex = new RegExp(escapeRegex(q.trim()), 'i');

    // Record search history if user is logged in
    if (req.user) {
      await SearchHistory.create({
        user: req.user._id,
        query: q.trim()
      });
    }

    let movies = [];
    let anime = [];
    let music = [];
    let games = [];

    const fetchAll = !category || category === 'all';

    if (fetchAll || category === 'movies') {
      movies = await Movie.find({
        isPublished: true,
        $or: [
          { title: regex },
          { director: regex },
          { genres: regex },
          { cast: regex }
        ]
      }).limit(8);
    }

    if (fetchAll || category === 'anime') {
      anime = await Anime.find({
        isPublished: true,
        $or: [
          { title: regex },
          { altTitle: regex },
          { genres: regex }
        ]
      }).limit(8);
    }

    if (fetchAll || category === 'music') {
      music = await Song.find({
        isPublished: true,
        $or: [
          { title: regex },
          { artist: regex },
          { album: regex },
          { genre: regex }
        ]
      }).limit(10);
    }

    if (fetchAll || category === 'games') {
      games = await Game.find({
        isPublished: true,
        $or: [
          { title: regex },
          { developer: regex },
          { genre: regex },
          { platform: regex }
        ]
      }).limit(8);
    }

    res.json({
      success: true,
      query: q,
      resultsCount: movies.length + anime.length + music.length + games.length,
      data: {
        movies,
        anime,
        music,
        games
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Quick autocomplete suggestions for header search bar
// @route   GET /api/search/suggestions
export const getSuggestions = async (req, res, next) => {
  try {
    const { q } = req.query;
    if (!q || q.length < 2) {
      return res.json({ success: true, data: [] });
    }

    const regex = new RegExp(escapeRegex(q.trim()), 'i');

    const [movies, animes, songs, games] = await Promise.all([
      Movie.find({ title: regex, isPublished: true }).select('title posterUrl rating').limit(3),
      Anime.find({ title: regex, isPublished: true }).select('title posterUrl rating').limit(3),
      Song.find({ title: regex, isPublished: true }).select('title artist coverUrl').limit(3),
      Game.find({ title: regex, isPublished: true }).select('title thumbnail rating').limit(3)
    ]);

    const suggestions = [
      ...movies.map(m => ({ id: m._id, title: m.title, type: 'movies', image: m.posterUrl, meta: `${m.rating} ★` })),
      ...animes.map(a => ({ id: a._id, title: a.title, type: 'anime', image: a.posterUrl, meta: `${a.rating} ★` })),
      ...songs.map(s => ({ id: s._id, title: s.title, type: 'music', image: s.coverUrl, meta: s.artist })),
      ...games.map(g => ({ id: g._id, title: g.title, type: 'games', image: g.thumbnail, meta: `${g.rating} ★` }))
    ];

    res.json({ success: true, data: suggestions });
  } catch (error) {
    next(error);
  }
};
