import Banner from '../models/Banner.js';
import Movie from '../models/Movie.js';
import Anime from '../models/Anime.js';
import Song from '../models/Song.js';
import Game from '../models/Game.js';
import WatchHistory from '../models/WatchHistory.js';
import PlaybackHistory from '../models/PlaybackHistory.js';
import HomepageSection from '../models/HomepageSection.js';

// @desc    Get all data required for the homepage
// @route   GET /api/home
export const getHomepageData = async (req, res, next) => {
  try {
    const [banners, movies, animes, songs, games, sections] = await Promise.all([
      Banner.find({ sectionType: 'home', isActive: true }).sort({ order: 1 }),
      Movie.find({ isPublished: true }).sort({ trending: -1, views: -1, rating: -1 }).limit(10),
      Anime.find({ isPublished: true }).sort({ trending: -1, views: -1, rating: -1 }).limit(10),
      Song.find({ isPublished: true }).sort({ trending: -1, plays: -1 }).limit(10),
      Game.find({ isPublished: true }).sort({ trending: -1, plays: -1, rating: -1 }).limit(10),
      HomepageSection.find({ isEnabled: true }).sort({ order: 1 })
    ]);

    // User-specific sections if authenticated
    let continueWatching = [];
    let recentlyPlayed = [];

    if (req.user) {
      const history = await WatchHistory.find({
        user: req.user._id,
        itemType: { $in: ['movie', 'anime', 'song'] },
        completed: false
      })
        .sort({ lastWatchedAt: -1 })
        .limit(8);

      continueWatching = await Promise.all(
        history.map(async (item) => {
          let content = null;
          if (item.itemType === 'movie') content = await Movie.findById(item.itemId);
          if (item.itemType === 'anime') content = await Anime.findById(item.itemId);
          if (item.itemType === 'song') content = await Song.findById(item.itemId);
          return { ...item.toObject(), content };
        })
      );
      continueWatching = continueWatching.filter(c => c.content !== null);

      const plays = await PlaybackHistory.find({ user: req.user._id })
        .sort({ playedAt: -1 })
        .populate('song')
        .limit(8);

      recentlyPlayed = plays.map(p => p.song).filter(Boolean);
    }

    // Transparent rule-based recommendations:
    // Blend of top rated items across all 4 sectors
    const [topMovie, topAnime, topSong, topGame] = await Promise.all([
      Movie.find({ isPublished: true }).sort({ rating: -1 }).limit(4),
      Anime.find({ isPublished: true }).sort({ rating: -1 }).limit(4),
      Song.find({ isPublished: true }).sort({ plays: -1 }).limit(4),
      Game.find({ isPublished: true }).sort({ rating: -1 }).limit(4)
    ]);

    const recommended = {
      movies: topMovie,
      anime: topAnime,
      music: topSong,
      games: topGame
    };

    res.json({
      success: true,
      data: {
        banners: banners.length > 0 ? banners : [
          {
            title: 'DUNE: PART TWO',
            subtitle: 'Paul Atreides unites with Chani and the Fremen while seeking revenge.',
            tag: 'CINEMATIC MASTERPIECE',
            ctaText: 'Watch Movie',
            ctaLink: '/movies',
            secondaryText: 'Explore Universe',
            secondaryLink: '/movies',
            backdropUrl: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1920&q=80',
            posterUrl: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=600&q=80'
          }
        ],
        trendingMovies: movies,
        trendingAnime: animes,
        popularMusic: songs,
        popularGames: games,
        continueWatching,
        recentlyPlayed,
        recommended,
        sections
      }
    });
  } catch (error) {
    next(error);
  }
};
