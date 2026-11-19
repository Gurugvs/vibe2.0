import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Film,
  Play,
  Star,
  Sparkles,
  Search,
  Info,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Filter,
  X,
  Clock,
  Calendar,
  Flame,
  Award,
  Clapperboard,
  Tv,
  Compass,
  ArrowRight,
  RotateCcw,
  SlidersHorizontal,
  Layers,
  Menu,
  Check,
  Settings
} from 'lucide-react';
import API from '../../services/api';
import MovieCard from '../../components/cards/MovieCard';
import MediaPlayer from '../../components/players/MediaPlayer';
import SafeImage from '../../components/common/SafeImage';
import { CardSkeleton } from '../../components/common/LoadingSkeleton';
import { useLibrary } from '../../context/LibraryContext';
import { useAuth } from '../../context/AuthContext';

// 10 Curated Genres with curated cinematic aesthetic photography
const GENRE_COLLECTIONS = [
  {
    id: 'Action',
    label: 'Action',
    tagline: 'High stakes, pulse-pounding thrills',
    image: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=700&q=80',
    color: '#D9A441'
  },
  {
    id: 'Adventure',
    label: 'Adventure',
    tagline: 'Vast horizons & epic journeys',
    image: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=700&q=80',
    color: '#E5A93C'
  },
  {
    id: 'Thriller',
    label: 'Thriller',
    tagline: 'Psychological mystery & suspense',
    image: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=700&q=80',
    color: '#C9912E'
  },
  {
    id: 'Science Fiction',
    label: 'Science Fiction',
    tagline: 'Cosmic frontiers & dystopian futures',
    image: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=700&q=80',
    color: '#85B6FF'
  },
  {
    id: 'Comedy',
    label: 'Comedy',
    tagline: 'Irreverent humor & lighthearted joy',
    image: 'https://images.unsplash.com/photo-1514306191717-452ec28c7814?auto=format&fit=crop&w=700&q=80',
    color: '#F4C542'
  },
  {
    id: 'Romance',
    label: 'Romance',
    tagline: 'Intimate passions & memorable love',
    image: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=700&q=80',
    color: '#E06D7A'
  },
  {
    id: 'Horror',
    label: 'Horror',
    tagline: 'Dark shadows & chilling nightmares',
    image: 'https://images.unsplash.com/photo-1509248961158-e54f6934749c?auto=format&fit=crop&w=700&q=80',
    color: '#D21319'
  },
  {
    id: 'Drama',
    label: 'Drama',
    tagline: 'Profound human emotion & storytelling',
    image: 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=700&q=80',
    color: '#A1A8B7'
  },
  {
    id: 'Animation',
    label: 'Animation',
    tagline: 'Visually stunning imaginative artistry',
    image: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=700&q=80',
    color: '#9C7CF8'
  },
  {
    id: 'Documentary',
    label: 'Documentary',
    tagline: 'Real stories, histories & truths',
    image: 'https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?auto=format&fit=crop&w=700&q=80',
    color: '#65D3A5'
  }
];

const MoviesPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isSaved, toggleSave, library, continueWatching } = useLibrary();

  // Core Data States
  const [allMovies, setAllMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activePlayer, setActivePlayer] = useState(null);

  // Hero Carousel State
  const [heroIndex, setHeroIndex] = useState(0);
  const [isHeroHovered, setIsHeroHovered] = useState(false);

  // Search & Filter States
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [sortBy, setSortBy] = useState('trending'); // 'trending', 'rating', 'newest', 'title'

  // Navigation & UI Refs
  const trendingScrollRef = useRef(null);
  const recentScrollRef = useRef(null);
  const topRatedScrollRef = useRef(null);
  const continueScrollRef = useRef(null);
  const catalogSectionRef = useRef(null);

  // Dynamic Genres controlled by Admin
  const [genres, setGenres] = useState(GENRE_COLLECTIONS);

  // Fetch full catalog & admin-controlled genres
  useEffect(() => {
    fetchCatalog();
    fetchGenres();
  }, []);

  const fetchCatalog = async () => {
    try {
      setLoading(true);
      const res = await API.get('/movies?limit=60&sort=trending');
      if (res.data.success) {
        setAllMovies(res.data.data);
      }
    } catch (err) {
      console.error('[Movies Catalog Error]', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchGenres = async () => {
    try {
      const res = await API.get('/movies/genres');
      if (res.data.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
        const dynamicList = res.data.data.map((g) => ({
          id: g.name,
          label: g.name,
          tagline: g.tagline || g.description || 'Curated cinema',
          image: g.image || 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=700&q=80',
          color: g.color || '#D9A441'
        }));
        setGenres(dynamicList);
      }
    } catch (err) {
      console.error('[Genres Fetch Error]', err);
    }
  };

  // Curate Hero Blockbusters (Prioritize admin-featured spotlight titles)
  const featuredMovies = useMemo(() => {
    if (!allMovies || allMovies.length === 0) return [];
    // Prioritize movies explicitly featured by admin
    const adminSpotlights = allMovies.filter((m) => m.featured && m.isPublished !== false);
    if (adminSpotlights.length > 0) {
      return adminSpotlights;
    }
    // Fallback to top-rated films if no specific titles are flagged
    const sorted = [...allMovies].sort((a, b) => (b.rating || 0) - (a.rating || 0));
    const curated = sorted.slice(0, 5);
    return curated.length > 0 ? curated : allMovies.slice(0, 5);
  }, [allMovies]);

  // Hero auto-rotation every 8 seconds
  useEffect(() => {
    if (isHeroHovered || featuredMovies.length <= 1) return;
    const interval = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % featuredMovies.length);
    }, 8000);
    return () => clearInterval(interval);
  }, [isHeroHovered, featuredMovies.length]);

  const currentHeroMovie = featuredMovies[heroIndex] || allMovies[0];

  // Helper for genre extraction (supports both array and comma-separated genres)
  const movieMatchesGenre = (movie, targetGenre) => {
    if (!movie.genres || targetGenre === 'All') return true;
    const normalized = targetGenre.toLowerCase().trim();
    return movie.genres.some((g) => {
      if (typeof g !== 'string') return false;
      return g.toLowerCase().includes(normalized);
    });
  };

  // Filtered & Sorted Movie Collection
  const filteredMovies = useMemo(() => {
    let result = [...allMovies];

    // Genre Filter
    if (selectedGenre !== 'All') {
      result = result.filter((m) => movieMatchesGenre(m, selectedGenre));
    }

    // Sorting
    if (sortBy === 'rating') {
      result.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    } else if (sortBy === 'newest') {
      result.sort((a, b) => (Number(b.releaseYear) || 0) - (Number(a.releaseYear) || 0));
    } else if (sortBy === 'title') {
      result.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
    } else {
      // 'trending' (default)
      result.sort((a, b) => ((b.views || 0) + (b.rating || 0) * 10) - ((a.views || 0) + (a.rating || 0) * 10));
    }

    return result;
  }, [allMovies, selectedGenre, sortBy]);

  // Curated Discovery Subsets
  const trendingList = useMemo(() => {
    return [...allMovies].sort((a, b) => (b.views || 0) - (a.views || 0)).slice(0, 10);
  }, [allMovies]);

  const topRatedList = useMemo(() => {
    return [...allMovies].filter((m) => (m.rating || 0) >= 8.5).sort((a, b) => (b.rating || 0) - (a.rating || 0));
  }, [allMovies]);

  const recentlyAddedList = useMemo(() => {
    return [...allMovies].sort((a, b) => (Number(b.releaseYear) || 0) - (Number(a.releaseYear) || 0)).slice(0, 10);
  }, [allMovies]);

  // Saved / Watchlist movies for this user
  const savedMovies = useMemo(() => {
    if (!library?.movies || library.movies.length === 0) return [];
    return library.movies;
  }, [library]);

  // Continue Watching items (strictly populated with valid movies)
  const activeContinueWatching = useMemo(() => {
    if (!continueWatching || continueWatching.length === 0) return [];
    return continueWatching
      .map((item) => {
        const movie = item.content || item.item;
        return {
          ...item,
          movie
        };
      })
      .filter(
        (item) =>
          item.itemType === 'movie' &&
          item.movie &&
          item.movie.title &&
          item.movie._id
      );
  }, [continueWatching]);

  // Active filters count
  const activeFilterCount = useMemo(() => {
    return selectedGenre !== 'All' ? 1 : 0;
  }, [selectedGenre]);

  const resetAllFilters = () => {
    setSelectedGenre('All');
    setSortBy('trending');
  };

  const handleGenreCardClick = (genreId) => {
    setSelectedGenre(genreId);
    if (catalogSectionRef.current) {
      catalogSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const scrollShelf = (ref, direction) => {
    if (ref.current) {
      const scrollAmount = direction === 'left' ? -480 : 480;
      ref.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  const openTrailerModal = (movie) => {
    if (!movie) return;
    const stream = movie.videoUrl || movie.downloadUrl;
    setActivePlayer({
      ...movie,
      videoUrl: stream
    });
  };

  return (
    <div className="min-h-screen bg-[#090B10] text-[#FFFFFF] font-sans antialiased selection:bg-[#D9A441] selection:text-[#090B10] pb-28">
      {/* ─────────────────────────────────────────────────────────────
          1. CINEMATIC HERO SECTION (Multi-featured carousel with 8s rotation)
      ───────────────────────────────────────────────────────────── */}
      {currentHeroMovie && (
        <section
          onMouseEnter={() => setIsHeroHovered(true)}
          onMouseLeave={() => setIsHeroHovered(false)}
          className="relative w-full min-h-[580px] lg:min-h-[720px] max-h-[820px] overflow-hidden flex items-end bg-[#090B10] transition-colors"
        >
          {/* Backdrop Images Stack with Cross-fade and subtle Ken Burns zoom */}
          <div className="absolute inset-0 overflow-hidden">
            {featuredMovies.map((movie, idx) => (
              <div
                key={movie._id}
                className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                  idx === heroIndex ? 'opacity-100 scale-100' : 'opacity-0 scale-105 pointer-events-none'
                }`}
              >
                <img
                  src={movie.backdropUrl || movie.posterUrl}
                  alt={movie.title}
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                  className="w-full h-full object-cover object-center transform scale-105 transition-transform duration-[12000ms] ease-out"
                />
              </div>
            ))}

            {/* Dark Cinematic Vignettes for Readability & Drama */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#090B10] via-[#090B10]/70 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#090B10] via-[#090B10]/80 to-transparent w-full md:w-3/4" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,transparent_0%,#090B10_100%)] opacity-40 pointer-events-none" />
          </div>

          {/* Hero Content (Positioned toward the lower-left, full width) */}
          <div className="relative w-full px-4 sm:px-8 lg:px-12 xl:px-16 2xl:px-20 pb-14 sm:pb-20 pt-32 sm:pt-36 z-20">
            <div className="max-w-2xl lg:max-w-3xl space-y-4">
              {/* Eyebrow Label with Admin Control */}
              <div className="flex items-center gap-2.5 flex-wrap">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#171B25]/90 backdrop-blur-md border border-[#D9A441]/30 text-[#D9A441] text-xs font-semibold tracking-wider uppercase shadow-sm">
                  <Sparkles className="w-3.5 h-3.5 fill-[#D9A441]" />
                  <span>FEATURED CINEMATIC SPOTLIGHT</span>
                </div>
                {(user?.role === 'admin' || user?.role === 'super_admin' || user?.role === 'content_manager') && (
                  <Link
                    to="/admin/movies?featured=true"
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#171B25]/90 hover:bg-[#D9A441]/20 text-[#A1A8B7] hover:text-[#D9A441] border border-white/[0.08] hover:border-[#D9A441]/40 text-xs font-semibold transition-all shadow-sm"
                    title="Control Hero Spotlight Banner Carousel in Admin"
                  >
                    <Settings className="w-3.5 h-3.5" />
                    <span>Manage Banner</span>
                  </Link>
                )}
              </div>

              {/* Movie Title in Manrope */}
              <h1 className="font-manrope text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.1] drop-shadow-md">
                {currentHeroMovie.title}
              </h1>

              {/* Metadata Pill Strip */}
              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 text-xs sm:text-sm text-[#A1A8B7] font-medium pt-1">
                {/* Gold Rating Badge */}
                <div className="flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-[#090B10]/80 backdrop-blur-md text-[#D9A441] font-bold border border-[#D9A441]/30 shadow-sm">
                  <Star className="w-3.5 h-3.5 fill-[#D9A441]" />
                  <span>{currentHeroMovie.rating ? Number(currentHeroMovie.rating).toFixed(1) : '8.8'}</span>
                  <span className="text-[10px] text-[#707889] font-normal uppercase">IMDb</span>
                </div>

                <span>•</span>
                <span className="text-white font-medium">{currentHeroMovie.releaseYear}</span>

                {currentHeroMovie.duration && (
                  <>
                    <span>•</span>
                    <span className="flex items-center gap-1 text-white">
                      <Clock className="w-3.5 h-3.5 text-[#707889]" />
                      {currentHeroMovie.duration}
                    </span>
                  </>
                )}

                <span>•</span>
                <span className="text-[#A1A8B7]">
                  {Array.isArray(currentHeroMovie.genres)
                    ? currentHeroMovie.genres.join(', ')
                    : currentHeroMovie.genres || 'Cinema'}
                </span>

                <span className="hidden sm:inline px-1.5 py-0.5 rounded bg-white/[0.08] text-[10px] text-white/80 font-mono uppercase tracking-wider border border-white/[0.06]">
                  4K Ultra HD
                </span>
              </div>

              {/* Synopsis / Description */}
              <p className="text-sm sm:text-base text-[#A1A8B7] line-clamp-3 leading-relaxed max-w-2xl font-normal">
                {currentHeroMovie.description}
              </p>

              {/* Actions Row */}
              <div className="flex flex-wrap items-center gap-3 pt-3">
                {/* Watch Trailer / Movie Primary CTA */}
                <button
                  onClick={() => openTrailerModal(currentHeroMovie)}
                  className="px-6 py-3 rounded-xl bg-[#D9A441] hover:bg-[#ECC266] text-[#090B10] font-manrope font-bold text-sm sm:text-base flex items-center gap-2 shadow-[0_8px_25px_rgba(217,164,65,0.35)] active:scale-95 transition-all cursor-pointer"
                >
                  <Play className="w-5 h-5 fill-current" />
                  <span>Watch Trailer</span>
                </button>

                {/* View Details Secondary CTA */}
                <Link
                  to={`/movies/${currentHeroMovie._id}`}
                  className="px-5 py-3 rounded-xl bg-[#1C2230]/90 hover:bg-[#252D40] text-white font-manrope font-semibold text-sm sm:text-base flex items-center gap-2 border border-white/[0.08] hover:border-white/20 active:scale-95 transition-all shadow-md"
                >
                  <Info className="w-4 h-4 text-[#A1A8B7]" />
                  <span>View Details</span>
                </Link>

                {/* Add / Remove Watchlist Action */}
                <button
                  onClick={() => toggleSave('movie', currentHeroMovie)}
                  className={`p-3 rounded-xl border border-white/[0.08] backdrop-blur-md transition-all active:scale-95 cursor-pointer ${
                    isSaved('movie', currentHeroMovie._id)
                      ? 'bg-[#D9A441] text-[#090B10] shadow-[0_0_15px_rgba(217,164,65,0.4)]'
                      : 'bg-[#171B25]/80 hover:bg-[#1C2230] text-white/80 hover:text-white'
                  }`}
                  title={isSaved('movie', currentHeroMovie._id) ? 'Saved in Watchlist' : 'Add to Watchlist'}
                >
                  <Bookmark
                    className={`w-5 h-5 ${isSaved('movie', currentHeroMovie._id) ? 'fill-current' : ''}`}
                  />
                </button>
              </div>
            </div>
          </div>

          {/* Hero Carousel Navigation Chevrons & Numbered Indicator Pills */}
          {featuredMovies.length > 1 && (
            <div className="absolute bottom-6 right-4 sm:right-8 lg:right-12 z-20 flex items-center gap-3">
              {/* Prev Button */}
              <button
                onClick={() =>
                  setHeroIndex((prev) => (prev === 0 ? featuredMovies.length - 1 : prev - 1))
                }
                className="w-10 h-10 rounded-full bg-[#171B25]/80 hover:bg-[#D9A441] hover:text-[#090B10] text-white border border-white/[0.08] flex items-center justify-center transition-all cursor-pointer shadow-md"
                aria-label="Previous movie"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              {/* Numbered Dots */}
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#171B25]/90 backdrop-blur-md border border-white/[0.08]">
                {featuredMovies.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setHeroIndex(idx)}
                    className={`transition-all duration-300 rounded-full ${
                      idx === heroIndex
                        ? 'w-6 h-2 bg-[#D9A441]'
                        : 'w-2 h-2 bg-white/20 hover:bg-white/40'
                    }`}
                    aria-label={`Go to slide ${idx + 1}`}
                  />
                ))}
              </div>

              {/* Next Button */}
              <button
                onClick={() =>
                  setHeroIndex((prev) => (prev + 1) % featuredMovies.length)
                }
                className="w-10 h-10 rounded-full bg-[#171B25]/80 hover:bg-[#D9A441] hover:text-[#090B10] text-white border border-white/[0.08] flex items-center justify-center transition-all cursor-pointer shadow-md"
                aria-label="Next movie"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </section>
      )}

      {/* ─────────────────────────────────────────────────────────────
          2. CONTINUE WATCHING & SAVED FILMS (Visible when history exists)
      ───────────────────────────────────────────────────────────── */}
      {activeContinueWatching.length > 0 && (
        <section className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 2xl:px-20 mt-12">
          <div className="flex items-end justify-between mb-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D9A441] uppercase tracking-wider mb-1">
                <Clock className="w-3.5 h-3.5" />
                <span>Resume Playback</span>
              </div>
              <h2 className="font-manrope text-xl sm:text-2xl font-bold text-white tracking-tight">
                Continue Watching
              </h2>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => scrollShelf(continueScrollRef, 'left')}
                className="p-2 rounded-xl bg-[#171B25] hover:bg-[#1C2230] text-white/70 hover:text-white border border-white/[0.08]"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => scrollShelf(continueScrollRef, 'right')}
                className="p-2 rounded-xl bg-[#171B25] hover:bg-[#1C2230] text-white/70 hover:text-white border border-white/[0.08]"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div
            ref={continueScrollRef}
            className="flex gap-4 overflow-x-auto pb-4 pt-1 no-scrollbar scroll-smooth"
          >
            {activeContinueWatching.map((item) => {
              const movie = item.movie;
              const pct = item.durationSeconds > 0
                ? Math.min(100, Math.max(5, Math.round((item.progressSeconds / item.durationSeconds) * 100)))
                : 25;

              return (
                <div
                  key={item._id || item.itemId}
                  className="flex-shrink-0 w-64 sm:w-72 rounded-2xl bg-[#171B25] overflow-hidden border border-white/[0.08] hover:border-[#D9A441]/40 transition-all group shadow-md"
                >
                  <div className="relative aspect-video w-full bg-[#11141C] overflow-hidden">
                    <SafeImage
                      src={movie.backdropUrl || movie.posterUrl}
                      alt={movie.title}
                      type="movie"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {/* Real Progress Bar */}
                    <div className="absolute bottom-0 inset-x-0 h-1.5 bg-black/60">
                      <div
                        className="h-full bg-[#D9A441] transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  <div className="p-3.5 bg-[#171B25] flex items-center justify-between">
                    <div className="min-w-0 pr-2">
                      <Link to={`/movies/${movie._id}`}>
                        <h4 className="font-manrope font-semibold text-sm text-white truncate hover:text-[#D9A441] transition-colors">
                          {movie.title}
                        </h4>
                      </Link>
                      <p className="text-xs text-[#707889] mt-0.5 font-sans">
                        {pct}% watched • {movie.duration || 'Feature'}
                      </p>
                    </div>

                    <button
                      onClick={() => openTrailerModal(movie)}
                      className="p-2 rounded-xl bg-white/[0.06] hover:bg-[#D9A441] hover:text-[#090B10] text-white/80 transition-colors flex-shrink-0 cursor-pointer"
                      title="Resume"
                    >
                      <Play className="w-4 h-4 fill-current" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* ─────────────────────────────────────────────────────────────
          5. TRENDING NOW (Horizontal Movie Carousel)
      ───────────────────────────────────────────────────────────── */}
      <section id="trending-now" className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 2xl:px-20 mt-14">
        <div className="flex items-end justify-between mb-5">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D9A441] uppercase tracking-wider mb-1">
              <Flame className="w-3.5 h-3.5" />
              <span>Global Audience Buzz</span>
            </div>
            <h2 className="font-manrope text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Trending Now
            </h2>
            <p className="text-xs sm:text-sm text-[#707889] mt-0.5">
              The most engaged cinematic titles across the platform this week
            </p>
          </div>

          <div className="flex items-center gap-2">
            <a
              href="#catalog-results"
              onClick={() => {
                setSortBy('trending');
                setSelectedGenre('All');
              }}
              className="text-xs sm:text-sm font-semibold text-[#D9A441] hover:underline mr-2"
            >
              View All &rarr;
            </a>
            <button
              onClick={() => scrollShelf(trendingScrollRef, 'left')}
              className="p-2.5 rounded-xl bg-[#171B25] hover:bg-[#1C2230] text-white/70 hover:text-white border border-white/[0.08] transition-colors"
              aria-label="Scroll left"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => scrollShelf(trendingScrollRef, 'right')}
              className="p-2.5 rounded-xl bg-[#171B25] hover:bg-[#1C2230] text-white/70 hover:text-white border border-white/[0.08] transition-colors"
              aria-label="Scroll right"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Carousel Items */}
        <div
          ref={trendingScrollRef}
          className="flex gap-4 sm:gap-5 overflow-x-auto pb-4 pt-1 no-scrollbar scroll-smooth"
        >
          {loading
            ? Array(6)
                .fill(0)
                .map((_, i) => <CardSkeleton key={i} />)
            : trendingList.map((movie) => (
                <MovieCard
                  key={movie._id}
                  movie={movie}
                  onPlay={openTrailerModal}
                  className="w-44 sm:w-52"
                />
              ))}
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          6. EXPLORE BY GENRE (Admin Dynamic Visual Cards)
      ───────────────────────────────────────────────────────────── */}
      <section id="explore-genres" className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 2xl:px-20 mt-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D9A441] uppercase tracking-wider mb-1">
              <Compass className="w-3.5 h-3.5" />
              <span>Curated Categories</span>
            </div>
            <h2 className="font-manrope text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Explore by Genre
            </h2>
            <p className="text-xs sm:text-sm text-[#707889] mt-0.5">
              Discover cinema across distinct stylistic traditions and storytelling flavors
            </p>
          </div>

          {/* Admin Control Link */}
          {(user?.role === 'admin' || user?.role === 'super_admin' || user?.role === 'content_manager') && (
            <Link
              to="/admin/categories?type=movie"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#171B25] hover:bg-[#1C2230] text-[#D9A441] hover:text-[#ECC266] border border-white/[0.08] hover:border-[#D9A441]/40 text-xs font-semibold transition-all shadow-sm self-start sm:self-auto cursor-pointer"
              title="Admin: Edit movie genres, artwork, taglines, and display order"
            >
              <Settings className="w-3.5 h-3.5 text-[#D9A441]" />
              <span>Manage Genres</span>
            </Link>
          )}
        </div>

        {/* Dynamic Genre Visual Cards Grid (Full Screen Fluid) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 xl:grid-cols-10 gap-3.5 sm:gap-4">
          {genres.map((genre) => {
            const isSelected = selectedGenre === genre.id;
            return (
              <button
                key={genre.id}
                onClick={() => handleGenreCardClick(genre.id)}
                className={`group relative h-36 sm:h-44 rounded-2xl overflow-hidden border text-left transition-all duration-300 transform hover:-translate-y-1.5 hover:shadow-[0_12px_30px_rgba(0,0,0,0.6)] ${
                  isSelected
                    ? 'border-[#D9A441] ring-2 ring-[#D9A441]/50'
                    : 'border-white/[0.08] hover:border-white/20'
                }`}
              >
                {/* Background Image with Slow Hover Scale */}
                <img
                  src={genre.image}
                  alt={genre.label}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                  onError={(e) => {
                    e.currentTarget.src =
                      'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=700&q=80';
                  }}
                />

                {/* Layered Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#090B10] via-[#090B10]/60 to-transparent" />
                <div className="absolute inset-0 bg-[#090B10]/30 group-hover:bg-transparent transition-colors" />

                {/* Content */}
                <div className="absolute inset-0 p-3.5 flex flex-col justify-end z-10">
                  <div className="flex items-center justify-between">
                    <h3 className="font-manrope font-bold text-sm sm:text-base text-white group-hover:text-[#D9A441] transition-colors">
                      {genre.label}
                    </h3>
                    <ArrowRight className="w-3.5 h-3.5 text-[#A1A8B7] group-hover:text-white transform group-hover:translate-x-1 transition-all" />
                  </div>
                  <p className="text-[11px] text-[#A1A8B7] line-clamp-1 mt-0.5 font-normal">
                    {genre.tagline}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          7. TOP RATED FILMS (8.5+ Masterpiece Showcase)
      ───────────────────────────────────────────────────────────── */}
      {topRatedList.length > 0 && (
        <section id="top-rated" className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 2xl:px-20 mt-16">
          <div className="flex items-end justify-between mb-5">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D9A441] uppercase tracking-wider mb-1">
                <Award className="w-3.5 h-3.5" />
                <span>Critical Acclaim</span>
              </div>
              <h2 className="font-manrope text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Top Rated Masterpieces
              </h2>
              <p className="text-xs sm:text-sm text-[#707889] mt-0.5">
                World-class cinematic achievements rated 8.5 and above
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => scrollShelf(topRatedScrollRef, 'left')}
                className="p-2.5 rounded-xl bg-[#171B25] hover:bg-[#1C2230] text-white/70 hover:text-white border border-white/[0.08] transition-colors"
                aria-label="Scroll left"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => scrollShelf(topRatedScrollRef, 'right')}
                className="p-2.5 rounded-xl bg-[#171B25] hover:bg-[#1C2230] text-white/70 hover:text-white border border-white/[0.08] transition-colors"
                aria-label="Scroll right"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div
            ref={topRatedScrollRef}
            className="flex gap-4 sm:gap-5 overflow-x-auto pb-4 pt-1 no-scrollbar scroll-smooth"
          >
            {topRatedList.map((movie) => (
              <MovieCard
                key={movie._id}
                movie={movie}
                onPlay={openTrailerModal}
                className="w-44 sm:w-52"
              />
            ))}
          </div>
        </section>
      )}

      {/* ─────────────────────────────────────────────────────────────
          8. RECENTLY ADDED RELEASES (Horizontal Shelf)
      ───────────────────────────────────────────────────────────── */}
      {recentlyAddedList.length > 0 && (
        <section className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 2xl:px-20 mt-16">
          <div className="flex items-end justify-between mb-5">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D9A441] uppercase tracking-wider mb-1">
                <Calendar className="w-3.5 h-3.5" />
                <span>New In Vibe Cinema</span>
              </div>
              <h2 className="font-manrope text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Recently Added
              </h2>
              <p className="text-xs sm:text-sm text-[#707889] mt-0.5">
                Fresh theatrical premieres and remastered editions
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => scrollShelf(recentScrollRef, 'left')}
                className="p-2.5 rounded-xl bg-[#171B25] hover:bg-[#1C2230] text-white/70 hover:text-white border border-white/[0.08] transition-colors"
                aria-label="Scroll left"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => scrollShelf(recentScrollRef, 'right')}
                className="p-2.5 rounded-xl bg-[#171B25] hover:bg-[#1C2230] text-white/70 hover:text-white border border-white/[0.08] transition-colors"
                aria-label="Scroll right"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div
            ref={recentScrollRef}
            className="flex gap-4 sm:gap-5 overflow-x-auto pb-4 pt-1 no-scrollbar scroll-smooth"
          >
            {recentlyAddedList.map((movie) => (
              <MovieCard
                key={movie._id}
                movie={movie}
                onPlay={openTrailerModal}
                className="w-44 sm:w-52"
              />
            ))}
          </div>
        </section>
      )}

      {/* ─────────────────────────────────────────────────────────────
          9. POPULAR MOVIES & FULL CATALOG GRID (Full Browser Width)
      ───────────────────────────────────────────────────────────── */}
      <section
        id="catalog-results"
        ref={catalogSectionRef}
        className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 2xl:px-20 mt-16"
      >
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6 pb-4 border-b border-white/[0.08]">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D9A441] uppercase tracking-wider mb-1">
              <Clapperboard className="w-3.5 h-3.5" />
              <span>Full Filmography</span>
            </div>
            <h2 className="font-manrope text-2xl sm:text-3xl font-bold text-white tracking-tight">
              {selectedGenre === 'All' ? 'Popular & Complete Collection' : `${selectedGenre} Films`}
            </h2>
          </div>

          <div className="flex items-center gap-3 text-xs text-[#A1A8B7]">
            <span>
              Showing <strong className="text-white">{filteredMovies.length}</strong> of{' '}
              {allMovies.length} cinematic titles
            </span>
            {activeFilterCount > 0 && (
              <button
                onClick={resetAllFilters}
                className="px-2.5 py-1 rounded-lg bg-[#171B25] hover:bg-[#1C2230] text-[#D9A441] border border-white/[0.08] transition-colors"
              >
                Clear Filters
              </button>
            )}
          </div>
        </div>

        {/* Responsive Poster Grid (Full Screen Expansion) */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-4 sm:gap-5 lg:gap-6">
            {Array(14)
              .fill(0)
              .map((_, i) => (
                <CardSkeleton key={i} />
              ))}
          </div>
        ) : filteredMovies.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-4 sm:gap-5 lg:gap-6">
            {filteredMovies.map((movie) => (
              <MovieCard
                key={movie._id}
                movie={movie}
                onPlay={openTrailerModal}
                className="w-full"
              />
            ))}
          </div>
        ) : (
          /* Empty Search & Filter State */
          <div className="text-center py-20 px-4 rounded-3xl bg-[#11141C] border border-white/[0.08] max-w-lg mx-auto">
            <div className="w-16 h-16 rounded-2xl bg-[#171B25] border border-white/[0.08] flex items-center justify-center text-[#707889] mx-auto mb-4">
              <Film className="w-8 h-8" />
            </div>
            <h3 className="font-manrope text-xl font-bold text-white">No Movies Found</h3>
            <p className="text-xs sm:text-sm text-[#A1A8B7] mt-1.5 leading-relaxed">
              We couldn't find any films matching &ldquo;{selectedGenre}&rdquo;. Try selecting a different genre.
            </p>
            <div className="pt-6">
              <button
                onClick={resetAllFilters}
                className="px-5 py-2.5 rounded-xl bg-[#D9A441] hover:bg-[#ECC266] text-[#090B10] font-manrope font-bold text-xs sm:text-sm transition-all"
              >
                Reset All Filters
              </button>
            </div>
          </div>
        )}
      </section>

      {/* ─────────────────────────────────────────────────────────────
          10. VIDEO PLAYER MODAL
      ───────────────────────────────────────────────────────────── */}
      {activePlayer && (
        <MediaPlayer
          isOpen={Boolean(activePlayer)}
          onClose={() => setActivePlayer(null)}
          title={activePlayer.title}
          subtitle={`${activePlayer.releaseYear} • ${
            Array.isArray(activePlayer.genres) ? activePlayer.genres.join(', ') : activePlayer.genres || 'Movie'
          }`}
          videoUrl={activePlayer.videoUrl}
          itemType="movie"
          itemId={activePlayer._id}
        />
      )}
    </div>
  );
};

export default MoviesPage;
