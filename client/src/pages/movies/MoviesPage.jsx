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
  Settings,
  Shield,
  Globe,
  Building2,
  Zap,
  Plus
} from 'lucide-react';
import API from '../../services/api';
import MovieCard from '../../components/cards/MovieCard';
import MediaPlayer from '../../components/players/MediaPlayer';
import SafeImage from '../../components/common/SafeImage';
import { CardSkeleton } from '../../components/common/LoadingSkeleton';
import AdminUniverseModal from '../../components/admin/AdminUniverseModal';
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

// Major Studios & Franchise Production Hubs
const STUDIO_COLLECTIONS = [
  {
    id: 'Walt Disney Pictures',
    name: 'Walt Disney Studios',
    shortName: 'DISNEY',
    tagline: 'Marvel • Pixar • Disney Classics',
    color: '#38BDF8',
    border: 'border-[#38BDF8]/30 hover:border-[#38BDF8]/70',
    bg: 'from-[#0c2340]/90 via-[#0d1a29]/80 to-[#090B10]',
    accentBg: 'bg-[#38BDF8]/15 text-[#38BDF8] border-[#38BDF8]/30',
    iconName: 'sparkles'
  },
  {
    id: 'Warner Bros. Pictures',
    name: 'Warner Bros. Pictures',
    shortName: 'WARNER BROS.',
    tagline: 'DC Studios • Dark Knight • WB',
    color: '#60A5FA',
    border: 'border-[#60A5FA]/30 hover:border-[#60A5FA]/70',
    bg: 'from-[#0b1c3d]/90 via-[#0c162c]/80 to-[#090B10]',
    accentBg: 'bg-[#60A5FA]/15 text-[#60A5FA] border-[#60A5FA]/30',
    iconName: 'shield'
  },
  {
    id: 'Universal Pictures',
    name: 'Universal Pictures',
    shortName: 'UNIVERSAL',
    tagline: 'Blockbusters • DreamWorks • Epics',
    color: '#F59E0B',
    border: 'border-[#F59E0B]/30 hover:border-[#F59E0B]/70',
    bg: 'from-[#2b1f0c]/90 via-[#1f1709]/80 to-[#090B10]',
    accentBg: 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/30',
    iconName: 'globe'
  },
  {
    id: 'Sony Pictures',
    name: 'Sony Pictures Entertainment',
    shortName: 'SONY PICTURES',
    tagline: 'Columbia • Spider-Verse • Marvel',
    color: '#EC4899',
    border: 'border-[#EC4899]/30 hover:border-[#EC4899]/70',
    bg: 'from-[#260e22]/90 via-[#1c0a1a]/80 to-[#090B10]',
    accentBg: 'bg-[#EC4899]/15 text-[#EC4899] border-[#EC4899]/30',
    iconName: 'film'
  },
  {
    id: 'Paramount Pictures',
    name: 'Paramount Pictures',
    shortName: 'PARAMOUNT',
    tagline: 'Hollywood Legends & Monumental Epics',
    color: '#06B6D4',
    border: 'border-[#06B6D4]/30 hover:border-[#06B6D4]/70',
    bg: 'from-[#0b242e]/90 via-[#091a21]/80 to-[#090B10]',
    accentBg: 'bg-[#06B6D4]/15 text-[#06B6D4] border-[#06B6D4]/30',
    iconName: 'compass'
  }
];

// Film Series & Sagas Hubs (Franchise Collections)
export const SERIES_COLLECTIONS = [
  {
    id: 'The Avengers Saga',
    title: 'The Avengers Saga',
    shortName: 'The Avengers',
    subtitle: 'Earth\'s mightiest heroes & the Infinity Gauntlet',
    universe: 'Marvel Studios',
    color: '#E62429',
    badge: 'MCU SAGA',
    image: 'https://images.unsplash.com/photo-1635805737707-575885ab0820?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 'The Dark Knight Trilogy',
    title: 'The Dark Knight Trilogy',
    shortName: 'The Dark Knight',
    subtitle: 'Christopher Nolan\'s definitive Batman masterpiece',
    universe: 'DC Studios',
    color: '#0078F0',
    badge: 'NOLAN TRILOGY',
    image: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 'Spider-Man Saga',
    title: 'Spider-Man Multiverse',
    shortName: 'Spider-Man',
    subtitle: 'Homecoming, Far From Home, No Way Home & Spider-Verse',
    universe: 'Marvel Studios',
    color: '#EF4444',
    badge: 'SPIDER-VERSE',
    image: 'https://images.unsplash.com/photo-1635805737707-575885ab0820?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 'Guardians of the Galaxy',
    title: 'Guardians of the Galaxy',
    shortName: 'Guardians',
    subtitle: 'James Gunn\'s cosmic rock \'n\' roll space opera',
    universe: 'Marvel Studios',
    color: '#F59E0B',
    badge: 'COSMIC TRILOGY',
    image: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 'Deadpool Collection',
    title: 'Deadpool Collection',
    shortName: 'Deadpool',
    subtitle: 'The Merc with a Mouth meets Wolverine',
    universe: 'Marvel Studios',
    color: '#DC2626',
    badge: 'R-RATED SAGA',
    image: 'https://images.unsplash.com/photo-1569003339405-ea396a5a8a90?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 'Batman Collection',
    title: 'Batman & Gotham Universe',
    shortName: 'Batman Universe',
    subtitle: 'The Batman, The Penguin & Gotham underworld',
    universe: 'DC Studios',
    color: '#3B82F6',
    badge: 'GOTHAM SAGA',
    image: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 'Iron Man Trilogy',
    title: 'Iron Man Trilogy',
    shortName: 'Iron Man',
    subtitle: 'Tony Stark\'s evolution from billionaire to savior',
    universe: 'Marvel Studios',
    color: '#D97706',
    badge: 'STARK TRILOGY',
    image: 'https://images.unsplash.com/photo-1635805737707-575885ab0820?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 'DC Extended Universe',
    title: 'DC Extended Universe',
    shortName: 'Justice League DCEU',
    subtitle: 'Zack Snyder\'s Justice League, Man of Steel & Superman',
    universe: 'DC Studios',
    color: '#2563EB',
    badge: 'JUSTICE LEAGUE',
    image: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=700&q=80'
  },
  {
    id: 'MCU Multiverse Saga',
    title: 'Marvel Cinematic Series',
    shortName: 'Marvel Series',
    subtitle: 'Loki, WandaVision, Moon Knight & multiversal TV sagas',
    universe: 'Marvel Studios',
    color: '#8B5CF6',
    badge: 'ORIGINAL SERIES',
    image: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=700&q=80'
  }
];

const DEFAULT_UNIVERSE_BARS = [
  {
    _id: 'default-marvel',
    name: 'Marvel Studios',
    title: 'Marvel Cinematic Universe',
    badge: 'MARVEL STUDIOS',
    subtitle: 'Avengers • Deadpool & Wolverine • X-Men • Spider-Verse',
    logoUrl: '/logos/marvel-studios.svg',
    backdropUrl: 'https://images.unsplash.com/photo-1635805737707-575885ab0820?auto=format&fit=crop&w=1920&q=80',
    brandColor: '#E62429',
    accentColor: '#EF4444',
    filterKey: 'Marvel Studios',
    order: 1,
    isActive: true
  },
  {
    _id: 'default-dc',
    name: 'DC Studios',
    title: 'DC Universe & Legends',
    badge: 'DC STUDIOS',
    subtitle: 'The Dark Knight Saga • Joker • Gotham Legends & DC Gods',
    logoUrl: '/logos/dc-studios.svg',
    backdropUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1920&q=80',
    brandColor: '#0078F0',
    accentColor: '#3B82F6',
    filterKey: 'DC Studios',
    order: 2,
    isActive: true
  }
];

const MoviesPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const isAdmin = ['admin', 'super_admin', 'content_manager'].includes(user?.role);
  const { isSaved, toggleSave, library, continueWatching } = useLibrary();

  // Core Data States
  const [allMovies, setAllMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activePlayer, setActivePlayer] = useState(null);

  // Dynamic Universe Bars (Managed by Admin)
  const [universeBars, setUniverseBars] = useState(DEFAULT_UNIVERSE_BARS);
  const [isUniverseModalOpen, setIsUniverseModalOpen] = useState(false);

  // Hero Carousel State
  const [heroIndex, setHeroIndex] = useState(0);
  const [isHeroHovered, setIsHeroHovered] = useState(false);

  // Search & Filter States
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [selectedStudio, setSelectedStudio] = useState('All');
  const [selectedUniverse, setSelectedUniverse] = useState('All'); // 'All', 'Marvel Studios', 'DC Studios'
  const [selectedSeries, setSelectedSeries] = useState('All'); // 'All' or specific saga name
  const [selectedContentType, setSelectedContentType] = useState('all'); // 'all', 'movie', 'series'
  const [sortBy, setSortBy] = useState('trending'); // 'trending', 'rating', 'newest', 'title'

  // Navigation & UI Refs
  const trendingScrollRef = useRef(null);
  const recentScrollRef = useRef(null);
  const topRatedScrollRef = useRef(null);
  const continueScrollRef = useRef(null);
  const catalogSectionRef = useRef(null);
  const marvelScrollRef = useRef(null);
  const dcScrollRef = useRef(null);
  const universeSlateScrollRef = useRef(null);
  const seriesSlateScrollRef = useRef(null);
  const tvSeriesScrollRef = useRef(null);
  const disneyScrollRef = useRef(null);
  const wbScrollRef = useRef(null);
  const universalScrollRef = useRef(null);
  const sonyScrollRef = useRef(null);
  const paramountScrollRef = useRef(null);
  const studioSlateScrollRef = useRef(null);

  // Dynamic Genres controlled by Admin
  const [genres, setGenres] = useState(GENRE_COLLECTIONS);

  // Fetch dynamic universe bars managed by admin
  const fetchUniverseBars = async () => {
    try {
      const res = await API.get('/movies/universes');
      if (res.data?.success && Array.isArray(res.data?.data) && res.data.data.length > 0) {
        setUniverseBars(res.data.data);
      }
    } catch (err) {
      console.warn('[fetchUniverseBars] Using defaults:', err);
    }
  };

  // Fetch full catalog, admin-controlled genres & universe bars
  useEffect(() => {
    fetchCatalog();
    fetchGenres();
    fetchUniverseBars();
  }, []);

  const fetchCatalog = async () => {
    try {
      setLoading(true);
      const res = await API.get('/movies?limit=150&sort=trending');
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

  // Helper for studio extraction
  const getMoviesByStudio = (query) => {
    if (!query || query === 'All') return allMovies;
    const q = query.toLowerCase();
    return allMovies.filter((m) => m.studio && m.studio.toLowerCase().includes(q));
  };

  // Helper for cinematic universe extraction (Marvel Studios, DC Studios)
  const getMoviesByUniverse = (universeId) => {
    if (!universeId || universeId === 'All') return [];
    if (universeId === 'Marvel Studios') {
      return allMovies.filter((m) =>
        m.universe === 'Marvel Studios' ||
        /marvel|avengers|deadpool|wolverine|x-men|x men|spider-man/i.test(`${m.title} ${m.studio || ''}`)
      );
    }
    if (universeId === 'DC Studios') {
      return allMovies.filter((m) =>
        m.universe === 'DC Studios' ||
        /dc comics|dc studios|batman|dark knight|joker|superman/i.test(`${m.title} ${m.studio || ''}`)
      );
    }
    return allMovies.filter((m) => m.universe && m.universe.toLowerCase().includes(universeId.toLowerCase()));
  };

  // Filtered & Sorted Movie Collection
  const filteredMovies = useMemo(() => {
    let result = [...allMovies];

    // Genre Filter
    if (selectedGenre !== 'All') {
      result = result.filter((m) => movieMatchesGenre(m, selectedGenre));
    }

    // Studio Filter
    if (selectedStudio !== 'All') {
      result = result.filter((m) => m.studio && m.studio.toLowerCase().includes(selectedStudio.toLowerCase()));
    }

    // Cinematic Universe Filter (Marvel / DC)
    if (selectedUniverse !== 'All') {
      const uMatchIds = getMoviesByUniverse(selectedUniverse).map((m) => m._id);
      result = result.filter((m) => uMatchIds.includes(m._id));
    }

    // Series / Franchise Filter
    if (selectedSeries !== 'All') {
      result = result.filter((m) => m.series && m.series.toLowerCase() === selectedSeries.toLowerCase());
    }

    // Content Type Filter ('all', 'movie', 'series')
    if (selectedContentType === 'series') {
      result = result.filter((m) => m.contentType === 'series' || (m.duration && m.duration.toLowerCase().includes('season')));
    } else if (selectedContentType === 'movie') {
      result = result.filter((m) => m.contentType !== 'series');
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
  }, [allMovies, selectedGenre, selectedStudio, selectedUniverse, selectedSeries, selectedContentType, sortBy]);

  // Dedicated Cinematic Series & Sagas Lists
  const activeSeriesMovies = useMemo(() => {
    if (selectedSeries === 'All') return [];
    return allMovies
      .filter((m) => m.series && m.series.toLowerCase() === selectedSeries.toLowerCase())
      .sort((a, b) => (a.seriesOrder || 1) - (b.seriesOrder || 1));
  }, [allMovies, selectedSeries]);

  const tvSeriesList = useMemo(() => {
    return allMovies.filter((m) => m.contentType === 'series' || (m.duration && m.duration.toLowerCase().includes('season')));
  }, [allMovies]);

  // Dedicated Cinematic Universe Lists (Marvel Studios & DC Studios)
  const marvelList = useMemo(() => getMoviesByUniverse('Marvel Studios'), [allMovies]);
  const dcList = useMemo(() => getMoviesByUniverse('DC Studios'), [allMovies]);
  const activeUniverseMovies = useMemo(() => {
    if (selectedUniverse === 'All') return [];
    return getMoviesByUniverse(selectedUniverse);
  }, [allMovies, selectedUniverse]);

  // Dedicated Separated Studio Lists
  const disneyList = useMemo(() => getMoviesByStudio('Walt Disney'), [allMovies]);
  const wbList = useMemo(() => getMoviesByStudio('Warner Bros'), [allMovies]);
  const universalList = useMemo(() => getMoviesByStudio('Universal'), [allMovies]);
  const sonyList = useMemo(() => getMoviesByStudio('Sony'), [allMovies]);
  const paramountList = useMemo(() => getMoviesByStudio('Paramount'), [allMovies]);

  const activeStudioMovies = useMemo(() => {
    if (selectedStudio === 'All') return [];
    return getMoviesByStudio(selectedStudio);
  }, [allMovies, selectedStudio]);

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
    let count = 0;
    if (selectedGenre !== 'All') count += 1;
    if (selectedStudio !== 'All') count += 1;
    if (selectedUniverse !== 'All') count += 1;
    if (selectedSeries !== 'All') count += 1;
    if (selectedContentType !== 'all') count += 1;
    return count;
  }, [selectedGenre, selectedStudio, selectedUniverse, selectedSeries, selectedContentType]);

  const resetAllFilters = () => {
    setSelectedGenre('All');
    setSelectedStudio('All');
    setSelectedUniverse('All');
    setSelectedSeries('All');
    setSelectedContentType('all');
    setSortBy('trending');
  };

  const handleGenreCardClick = (genreId) => {
    setSelectedGenre(genreId);
    if (catalogSectionRef.current) {
      catalogSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleStudioCardClick = (studioId) => {
    setSelectedUniverse('All');
    if (selectedStudio === studioId) {
      setSelectedStudio('All');
    } else {
      setSelectedStudio(studioId);
    }
  };

  const handleUniverseCardClick = (universeId) => {
    setSelectedStudio('All');
    if (selectedUniverse === universeId) {
      setSelectedUniverse('All');
    } else {
      setSelectedUniverse(universeId);
    }
  };

  const renderStudioIcon = (iconName, className = 'w-5 h-5') => {
    switch (iconName) {
      case 'sparkles':
        return <Sparkles className={className} />;
      case 'shield':
        return <Shield className={className} />;
      case 'globe':
        return <Globe className={className} />;
      case 'compass':
        return <Compass className={className} />;
      case 'film':
      default:
        return <Film className={className} />;
    }
  };

  const scrollShelf = (ref, direction) => {
    if (ref.current) {
      const scrollAmount = direction === 'left' ? -680 : 680;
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
          className="flex gap-4 sm:gap-6 overflow-x-auto pb-4 pt-1 no-scrollbar scroll-smooth"
        >
          {loading
            ? Array(6)
                .fill(0)
                .map((_, i) => (
                  <div key={i} className="w-56 sm:w-64 md:w-72 lg:w-80 flex-shrink-0">
                    <CardSkeleton />
                  </div>
                ))
            : trendingList.map((movie) => (
                <MovieCard
                  key={movie._id}
                  movie={movie}
                  onPlay={openTrailerModal}
                  className="w-56 sm:w-64 md:w-72 lg:w-80 flex-shrink-0"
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

        {/* Dynamic Genre Visual Cards Grid (Cinematic 2-Row Balanced Grid) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-5">
          {genres.map((genre) => {
            const isSelected = selectedGenre === genre.id;
            return (
              <button
                key={genre.id}
                onClick={() => handleGenreCardClick(genre.id)}
                className={`group relative h-44 sm:h-52 md:h-56 rounded-2xl overflow-hidden border text-left transition-all duration-300 transform hover:-translate-y-1.5 hover:shadow-[0_16px_36px_rgba(0,0,0,0.6)] ${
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
                <div className="absolute inset-0 p-4 sm:p-5 flex flex-col justify-end z-10">
                  <div className="flex items-center justify-between">
                    <h3 className="font-manrope font-bold text-base sm:text-lg text-white group-hover:text-[#D9A441] transition-colors">
                      {genre.label}
                    </h3>
                    <ArrowRight className="w-4 h-4 text-[#A1A8B7] group-hover:text-white transform group-hover:translate-x-1 transition-all" />
                  </div>
                  <p className="text-xs sm:text-sm text-[#A1A8B7] line-clamp-1 mt-1 font-normal">
                    {genre.tagline}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          7. CINEMATIC UNIVERSES (Marvel Studios, DC Studios & Franchise Bars)
      ───────────────────────────────────────────────────────────── */}
      <section id="cinematic-universes" className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 2xl:px-20 mt-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#EF4444] uppercase tracking-wider mb-1">
              <Zap className="w-3.5 h-3.5 fill-[#EF4444]" />
              <span>Franchise Multiverse</span>
            </div>
            <h2 className="font-manrope text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Cinematic Universes • Marvel & DC Studios
            </h2>
            <p className="text-xs sm:text-sm text-[#707889] mt-0.5">
              Explore interconnected superhero sagas, comic-book legends, and epic multiverses
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isAdmin && (
              <>
                <button
                  onClick={() => setIsUniverseModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EF4444] hover:bg-[#DC2626] text-white border border-[#EF4444]/40 text-xs font-bold transition-all shadow-[0_0_12px_rgba(239,68,68,0.35)] cursor-pointer"
                  title="Admin: Add new cinematic universe bar"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Bar</span>
                </button>
                <button
                  onClick={() => setIsUniverseModalOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#171B25] hover:bg-[#1C2230] text-white/80 hover:text-white border border-white/[0.08] text-xs font-semibold transition-all cursor-pointer"
                  title="Admin: Manage existing universe bars"
                >
                  <Settings className="w-3.5 h-3.5" />
                  <span>Manage Bars</span>
                </button>
              </>
            )}
            {selectedUniverse !== 'All' && (
              <button
                onClick={() => setSelectedUniverse('All')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#171B25] hover:bg-[#1C2230] text-[#D9A441] border border-[#D9A441]/30 text-xs font-semibold transition-all shadow-sm cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Show Both Universes</span>
              </button>
            )}
          </div>
        </div>

        {/* Universe Spotlight Cards: Dynamically loaded and managed by Admin */}
        <div className={`grid grid-cols-1 ${universeBars.length > 2 ? 'md:grid-cols-3' : 'md:grid-cols-2'} gap-4 sm:gap-6 mb-10`}>
          {universeBars.map((bar) => {
            const isSelected = selectedUniverse.toLowerCase() === bar.filterKey.toLowerCase();
            const count = allMovies.filter((m) =>
              (m.universe && m.universe.toLowerCase() === bar.filterKey.toLowerCase()) ||
              (m.studio && m.studio.toLowerCase().includes(bar.filterKey.toLowerCase()))
            ).length;

            return (
              <button
                key={bar._id || bar.name}
                onClick={() => handleUniverseCardClick(bar.filterKey)}
                className={`group relative overflow-hidden rounded-2xl border p-5 sm:p-6 text-left transition-all duration-300 transform hover:-translate-y-1 cursor-pointer min-h-[170px] flex flex-col justify-between ${
                  isSelected
                    ? 'ring-2 shadow-2xl'
                    : 'border-white/[0.08] hover:border-white/20 bg-[#11141C]'
                }`}
                style={{
                  borderColor: isSelected ? bar.brandColor : undefined,
                  boxShadow: isSelected ? `0 0 25px ${bar.brandColor}55` : undefined
                }}
              >
                {/* Background Backdrop Image with Atmospheric Gradient */}
                {bar.backdropUrl && (
                  <img
                    src={bar.backdropUrl}
                    alt={bar.title}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-30 group-hover:opacity-45"
                  />
                )}
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background: `linear-gradient(135deg, ${bar.brandColor}bb 0%, #090B10ea 65%, #090B10 100%)`
                  }}
                />

                {/* Top Header: Badge, Logo, and Film Count */}
                <div className="relative z-10 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span
                      className="px-3 py-1 rounded-md text-white font-black text-xs tracking-wider shadow-md uppercase"
                      style={{ backgroundColor: bar.brandColor }}
                    >
                      {bar.badge || 'STUDIOS'}
                    </span>
                    {isAdmin && (
                      <span
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsUniverseModalOpen(true);
                        }}
                        className="opacity-0 group-hover:opacity-100 px-2 py-0.5 rounded-md bg-black/60 hover:bg-black/90 text-white/90 hover:text-white transition-opacity text-[10px] font-bold border border-white/20"
                        title="Edit this bar"
                      >
                        Edit Bar
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    {/* Authentic Brand Logo Image */}
                    {bar.logoUrl && (
                      <img
                        src={bar.logoUrl}
                        alt={`${bar.name} Logo`}
                        className="h-7 sm:h-8 max-w-[130px] sm:max-w-[160px] object-contain drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)] filter"
                      />
                    )}
                    <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-md border border-white/10 text-white/90 shadow">
                      {count} {count === 1 ? 'Film' : 'Films'}
                    </span>
                  </div>
                </div>

                {/* Bottom Details: Title and Subtitle */}
                <div className="relative z-10 mt-6">
                  <h3
                    className="font-manrope text-xl sm:text-2xl font-black text-white transition-colors flex items-center gap-2"
                    style={{ color: isSelected ? bar.brandColor : '#FFFFFF' }}
                  >
                    <span>{bar.title}</span>
                    <Zap className="w-4 h-4 fill-current opacity-80" style={{ color: bar.brandColor }} />
                  </h3>
                  <p className="text-xs sm:text-sm text-[#A1A8B7] mt-1 font-sans line-clamp-2">
                    {bar.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Universe Shelves: Filtered vs Default */}
        {selectedUniverse !== 'All' ? (
          <div className="rounded-2xl bg-[#11141C]/60 border border-white/[0.08] p-5 sm:p-6 mb-8">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-2.5">
                <span
                  className={`px-2.5 py-0.5 rounded text-xs font-black uppercase text-white ${
                    selectedUniverse === 'Marvel Studios' ? 'bg-[#E62429]' : 'bg-[#0078F0]'
                  }`}
                >
                  {selectedUniverse === 'Marvel Studios' ? 'MARVEL' : 'DC'}
                </span>
                <h3 className="font-manrope text-xl sm:text-2xl font-bold text-white">
                  {selectedUniverse} Collection
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => scrollShelf(universeSlateScrollRef, 'left')}
                  className="p-2 rounded-xl bg-[#171B25] hover:bg-[#1C2230] text-white/70 hover:text-white border border-white/[0.08]"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => scrollShelf(universeSlateScrollRef, 'right')}
                  className="p-2 rounded-xl bg-[#171B25] hover:bg-[#1C2230] text-white/70 hover:text-white border border-white/[0.08]"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div
              ref={universeSlateScrollRef}
              className="flex gap-4 sm:gap-6 overflow-x-auto pb-4 pt-1 no-scrollbar scroll-smooth"
            >
              {activeUniverseMovies.map((movie) => (
                <MovieCard
                  key={movie._id}
                  movie={movie}
                  onPlay={openTrailerModal}
                  className="w-56 sm:w-64 md:w-72 lg:w-80 flex-shrink-0"
                />
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-12 mb-8">
            {/* Marvel Studios Dedicated Shelf */}
            {marvelList.length > 0 && (
              <div>
                <div className="flex items-end justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <img
                      src="/logos/marvel-studios.svg"
                      alt="Marvel Studios"
                      className="h-7 max-w-[130px] object-contain drop-shadow"
                    />
                    <div>
                      <h3 className="font-manrope text-lg sm:text-xl font-bold text-white flex items-center gap-1.5">
                        <span>Marvel Studios Universe</span>
                        <Zap className="w-3.5 h-3.5 text-[#EF4444] fill-current" />
                      </h3>
                      <p className="text-xs text-[#707889]">
                        Avengers, Deadpool & Wolverine, X-Men, and Multiverse sagas ({marvelList.length} titles)
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setSelectedUniverse('Marvel Studios')}
                      className="text-xs font-semibold text-[#EF4444] hover:underline mr-2 cursor-pointer"
                    >
                      Explore Marvel &rarr;
                    </button>
                    <button
                      onClick={() => scrollShelf(marvelScrollRef, 'left')}
                      className="p-2 rounded-xl bg-[#171B25] hover:bg-[#1C2230] text-white/70 hover:text-white border border-white/[0.08]"
                      aria-label="Scroll Marvel left"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => scrollShelf(marvelScrollRef, 'right')}
                      className="p-2 rounded-xl bg-[#171B25] hover:bg-[#1C2230] text-white/70 hover:text-white border border-white/[0.08]"
                      aria-label="Scroll Marvel right"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div
                  ref={marvelScrollRef}
                  className="flex gap-4 sm:gap-6 overflow-x-auto pb-4 pt-1 no-scrollbar scroll-smooth"
                >
                  {marvelList.map((movie) => (
                    <MovieCard
                      key={movie._id}
                      movie={movie}
                      onPlay={openTrailerModal}
                      className="w-56 sm:w-64 md:w-72 lg:w-80 flex-shrink-0"
                    />
                  ))}
                </div>
              </div>
            )}

            {/* DC Studios Dedicated Shelf */}
            {dcList.length > 0 && (
              <div>
                <div className="flex items-end justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <img
                      src="/logos/dc-studios.svg"
                      alt="DC Studios"
                      className="h-7 max-w-[130px] object-contain drop-shadow"
                    />
                    <div>
                      <h3 className="font-manrope text-lg sm:text-xl font-bold text-white flex items-center gap-1.5">
                        <span>DC Studios Universe</span>
                        <Shield className="w-3.5 h-3.5 text-[#3B82F6]" />
                      </h3>
                      <p className="text-xs text-[#707889]">
                        The Dark Knight, Joker, and legendary DC Comics cinema ({dcList.length} titles)
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setSelectedUniverse('DC Studios')}
                      className="text-xs font-semibold text-[#3B82F6] hover:underline mr-2 cursor-pointer"
                    >
                      Explore DC &rarr;
                    </button>
                    <button
                      onClick={() => scrollShelf(dcScrollRef, 'left')}
                      className="p-2 rounded-xl bg-[#171B25] hover:bg-[#1C2230] text-white/70 hover:text-white border border-white/[0.08]"
                      aria-label="Scroll DC left"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => scrollShelf(dcScrollRef, 'right')}
                      className="p-2 rounded-xl bg-[#171B25] hover:bg-[#1C2230] text-white/70 hover:text-white border border-white/[0.08]"
                      aria-label="Scroll DC right"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div
                  ref={dcScrollRef}
                  className="flex gap-4 sm:gap-6 overflow-x-auto pb-4 pt-1 no-scrollbar scroll-smooth"
                >
                  {dcList.map((movie) => (
                    <MovieCard
                      key={movie._id}
                      movie={movie}
                      onPlay={openTrailerModal}
                      className="w-56 sm:w-64 md:w-72 lg:w-80 flex-shrink-0"
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* ─────────────────────────────────────────────────────────────
          7B. LEGENDARY FILM SERIES & SAGAS (Franchise Collections)
      ───────────────────────────────────────────────────────────── */}
      <section id="film-series" className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 2xl:px-20 mt-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D9A441] uppercase tracking-wider mb-1">
              <Layers className="w-3.5 h-3.5" />
              <span>Franchise Sagas</span>
            </div>
            <h2 className="font-manrope text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Legendary Film Series & Sagas
            </h2>
            <p className="text-xs sm:text-sm text-[#707889] mt-0.5">
              Explore multipart cinematic franchises and sequential story arcs across Marvel, DC & timeless epics
            </p>
          </div>

          <div className="flex items-center gap-2">
            {selectedSeries !== 'All' && (
              <button
                onClick={() => setSelectedSeries('All')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#171B25] hover:bg-[#1C2230] text-[#D9A441] border border-[#D9A441]/30 text-xs font-semibold transition-all shadow-sm cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Show All Series</span>
              </button>
            )}
          </div>
        </div>

        {/* Series Sagas Hub Quick Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5 sm:gap-4 mb-8">
          {SERIES_COLLECTIONS.map((ser) => {
            const isSelected = selectedSeries === ser.id;
            const count = allMovies.filter((m) => m.series && m.series.toLowerCase() === ser.id.toLowerCase()).length;
            return (
              <button
                key={ser.id}
                onClick={() => setSelectedSeries(selectedSeries === ser.id ? 'All' : ser.id)}
                className={`group relative h-40 sm:h-44 rounded-2xl overflow-hidden border text-left transition-all duration-300 transform hover:-translate-y-1 hover:shadow-xl cursor-pointer ${
                  isSelected
                    ? 'border-[#D9A441] ring-2 ring-[#D9A441]/50 shadow-[0_0_20px_rgba(217,164,65,0.4)]'
                    : 'border-white/[0.08] hover:border-white/25'
                }`}
              >
                <img
                  src={ser.image}
                  alt={ser.title}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#090B10] via-[#090B10]/75 to-transparent" />
                <div className="absolute inset-0 p-3.5 flex flex-col justify-end z-10">
                  <div className="flex items-center justify-between mb-1">
                    <span
                      className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider text-white shadow"
                      style={{ backgroundColor: ser.color }}
                    >
                      {ser.badge}
                    </span>
                    <span className="text-[11px] font-semibold text-[#A1A8B7]">
                      {count} {count === 1 ? 'Title' : 'Titles'}
                    </span>
                  </div>
                  <h3 className="font-manrope font-bold text-sm sm:text-base text-white group-hover:text-[#D9A441] transition-colors line-clamp-1">
                    {ser.shortName}
                  </h3>
                  <p className="text-[11px] text-[#A1A8B7] line-clamp-1 mt-0.5 font-normal">
                    {ser.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Selected Series Slate in Sequential Chronological Order */}
        {selectedSeries !== 'All' ? (
          <div className="p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-[#171B25] to-[#11141C] border border-[#D9A441]/30 shadow-2xl mb-8">
            <div className="flex items-center justify-between mb-4">
              <div>
                <span className="text-xs font-semibold text-[#D9A441] uppercase tracking-wider flex items-center gap-1.5 mb-1">
                  <Layers className="w-3.5 h-3.5" /> Sequential Franchise Order
                </span>
                <h3 className="font-manrope text-xl sm:text-2xl font-bold text-white">
                  {selectedSeries}
                </h3>
                <p className="text-xs text-[#707889] mt-0.5">
                  Showing {activeSeriesMovies.length} cinematic titles in story order
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => scrollShelf(seriesSlateScrollRef, 'left')}
                  className="p-2 rounded-xl bg-[#171B25] hover:bg-[#1C2230] text-white/70 hover:text-white border border-white/[0.08]"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => scrollShelf(seriesSlateScrollRef, 'right')}
                  className="p-2 rounded-xl bg-[#171B25] hover:bg-[#1C2230] text-white/70 hover:text-white border border-white/[0.08]"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div
              ref={seriesSlateScrollRef}
              className="flex gap-4 sm:gap-6 overflow-x-auto pb-4 pt-1 no-scrollbar scroll-smooth"
            >
              {activeSeriesMovies.map((movie, idx) => (
                <div key={movie._id} className="relative flex-shrink-0">
                  <div className="absolute top-2 left-2 z-30 px-2.5 py-0.5 rounded-md bg-[#090B10]/90 backdrop-blur-md text-[10px] font-black text-[#D9A441] border border-white/[0.12] shadow">
                    Part {movie.seriesOrder || idx + 1}
                  </div>
                  <MovieCard
                    movie={movie}
                    onPlay={openTrailerModal}
                    className="w-56 sm:w-64 md:w-72 lg:w-80 flex-shrink-0"
                  />
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {/* Dedicated Cinematic TV Series Shelf (Loki, The Penguin, WandaVision, Peacemaker, etc.) */}
        {tvSeriesList.length > 0 && (
          <div className="mt-8 mb-4">
            <div className="flex items-end justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-[#8B5CF6]/15 border border-[#8B5CF6]/30 flex items-center justify-center text-[#8B5CF6]">
                  <Tv className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-manrope text-lg sm:text-xl font-bold text-white flex items-center gap-2">
                    <span>Cinematic TV Series & Shows</span>
                    <span className="px-2 py-0.5 rounded bg-[#8B5CF6] text-white text-[10px] font-black tracking-wider">
                      SERIES
                    </span>
                  </h3>
                  <p className="text-xs text-[#707889]">
                    Marvel & DC original series — Loki, The Penguin, WandaVision, Peacemaker & Moon Knight ({tvSeriesList.length} shows)
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setSelectedContentType(selectedContentType === 'series' ? 'all' : 'series')}
                  className="text-xs font-semibold text-[#8B5CF6] hover:underline mr-2 cursor-pointer"
                >
                  View All Series &rarr;
                </button>
                <button
                  onClick={() => scrollShelf(tvSeriesScrollRef, 'left')}
                  className="p-2 rounded-xl bg-[#171B25] hover:bg-[#1C2230] text-white/70 hover:text-white border border-white/[0.08]"
                  aria-label="Scroll TV Series left"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => scrollShelf(tvSeriesScrollRef, 'right')}
                  className="p-2 rounded-xl bg-[#171B25] hover:bg-[#1C2230] text-white/70 hover:text-white border border-white/[0.08]"
                  aria-label="Scroll TV Series right"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div
              ref={tvSeriesScrollRef}
              className="flex gap-4 sm:gap-6 overflow-x-auto pb-4 pt-1 no-scrollbar scroll-smooth"
            >
              {tvSeriesList.map((show) => (
                <MovieCard
                  key={show._id}
                  movie={show}
                  onPlay={openTrailerModal}
                  className="w-56 sm:w-64 md:w-72 lg:w-80 flex-shrink-0"
                />
              ))}
            </div>
          </div>
        )}
      </section>

      {/* ─────────────────────────────────────────────────────────────
          8. MAJOR PRODUCTION STUDIOS & BRAND HUBS
          (Walt Disney, Warner Bros, Universal, Sony Pictures, Paramount)
      ───────────────────────────────────────────────────────────── */}
      <section id="studio-hubs" className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 2xl:px-20 mt-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D9A441] uppercase tracking-wider mb-1">
              <Building2 className="w-3.5 h-3.5" />
              <span>Iconic Studios</span>
            </div>
            <h2 className="font-manrope text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Major Studios & Production Houses
            </h2>
            <p className="text-xs sm:text-sm text-[#707889] mt-0.5">
              Explore films produced by legendary studios — Walt Disney, Warner Bros., Universal, Sony & Paramount
            </p>
          </div>

          <div className="flex items-center gap-2">
            {selectedStudio !== 'All' && (
              <button
                onClick={() => setSelectedStudio('All')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#171B25] hover:bg-[#1C2230] text-[#D9A441] border border-[#D9A441]/30 text-xs font-semibold transition-all shadow-sm cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Show All Studios</span>
              </button>
            )}
            {(user?.role === 'admin' || user?.role === 'super_admin' || user?.role === 'content_manager') && (
              <Link
                to="/admin/movies"
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#171B25] hover:bg-[#1C2230] text-[#A1A8B7] hover:text-white border border-white/[0.08] text-xs font-semibold transition-all"
                title="Manage movie studios in Admin Panel"
              >
                <Settings className="w-3.5 h-3.5 text-[#D9A441]" />
                <span>Studio Config</span>
              </Link>
            )}
          </div>
        </div>

        {/* Studio Hubs Quick Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4 mb-10">
          {STUDIO_COLLECTIONS.map((studio) => {
            const count = getMoviesByStudio(studio.id).length;
            const isSelected = selectedStudio === studio.id;
            return (
              <button
                key={studio.id}
                onClick={() => handleStudioCardClick(studio.id)}
                className={`group relative overflow-hidden rounded-2xl border p-4 sm:p-5 text-left transition-all duration-300 transform hover:-translate-y-1 hover:shadow-[0_12px_28px_rgba(0,0,0,0.5)] cursor-pointer ${
                  isSelected
                    ? 'border-[#D9A441] bg-[#171B25] ring-2 ring-[#D9A441]/50'
                    : 'border-white/[0.08] hover:border-white/20 bg-[#11141C]'
                }`}
              >
                {/* Subtle Studio Ambient Gradient Glow */}
                <div
                  className={`absolute inset-0 bg-gradient-to-br ${studio.bg} opacity-50 group-hover:opacity-80 transition-opacity`}
                />

                <div className="relative z-10 flex flex-col h-full justify-between gap-3">
                  <div className="flex items-center justify-between">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center border ${studio.accentBg}`}
                    >
                      {renderStudioIcon(studio.iconName, 'w-4 h-4')}
                    </div>
                    <span className="text-[11px] font-mono font-medium px-2 py-0.5 rounded-full bg-white/[0.06] border border-white/[0.08] text-white/70">
                      {count} {count === 1 ? 'film' : 'films'}
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-[#707889] block font-semibold">
                      {studio.shortName}
                    </span>
                    <h3 className="font-manrope font-bold text-sm sm:text-base text-white group-hover:text-[#D9A441] transition-colors leading-tight mt-0.5">
                      {studio.name}
                    </h3>
                    <p className="text-[11px] text-[#A1A8B7] mt-1 line-clamp-1 font-sans">
                      {studio.tagline}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Studio Shelves: If a studio is selected, show that studio's full shelf; else show dedicated shelves for each studio */}
        {selectedStudio !== 'All' ? (
          <div className="rounded-2xl bg-[#11141C]/60 border border-white/[0.08] p-5 sm:p-6 mb-6">
            <div className="flex items-center justify-between mb-5">
              <div>
                <span className="text-xs uppercase tracking-wider text-[#D9A441] font-semibold">
                  Filtered Studio Slate
                </span>
                <h3 className="font-manrope text-xl sm:text-2xl font-bold text-white">
                  {selectedStudio}
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => scrollShelf(studioSlateScrollRef, 'left')}
                  className="p-2.5 rounded-xl bg-[#171B25] hover:bg-[#1C2230] text-white/70 hover:text-white border border-white/[0.08]"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  onClick={() => scrollShelf(studioSlateScrollRef, 'right')}
                  className="p-2.5 rounded-xl bg-[#171B25] hover:bg-[#1C2230] text-white/70 hover:text-white border border-white/[0.08]"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div
              ref={studioSlateScrollRef}
              className="flex gap-4 sm:gap-6 overflow-x-auto pb-4 pt-1 no-scrollbar scroll-smooth"
            >
              {activeStudioMovies.length > 0 ? (
                activeStudioMovies.map((movie) => (
                  <MovieCard
                    key={movie._id}
                    movie={movie}
                    onPlay={openTrailerModal}
                    className="w-56 sm:w-64 md:w-72 lg:w-80 flex-shrink-0"
                  />
                ))
              ) : (
                <p className="text-sm text-[#707889] py-8">
                  No movies currently categorized under {selectedStudio}.
                </p>
              )}
            </div>
          </div>
        ) : (
          /* When All Studios are shown, render separate carousels for each major studio! */
          <div className="space-y-12">
            {/* 1. Walt Disney Studios Shelf */}
            {disneyList.length > 0 && (
              <div>
                <div className="flex items-end justify-between mb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-[#38BDF8]/15 border border-[#38BDF8]/30 flex items-center justify-center text-[#38BDF8]">
                      <Sparkles className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <h3 className="font-manrope text-lg sm:text-xl font-bold text-white">
                        Walt Disney Studios
                      </h3>
                      <p className="text-xs text-[#707889]">
                        Marvel Cinematic Universe, Pixar, and Disney Classics ({disneyList.length} titles)
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setSelectedStudio('Walt Disney Pictures')}
                      className="text-xs font-semibold text-[#38BDF8] hover:underline mr-2 cursor-pointer"
                    >
                      Explore Disney &rarr;
                    </button>
                    <button
                      onClick={() => scrollShelf(disneyScrollRef, 'left')}
                      className="p-2 rounded-xl bg-[#171B25] hover:bg-[#1C2230] text-white/70 hover:text-white border border-white/[0.08]"
                      aria-label="Scroll Disney left"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => scrollShelf(disneyScrollRef, 'right')}
                      className="p-2 rounded-xl bg-[#171B25] hover:bg-[#1C2230] text-white/70 hover:text-white border border-white/[0.08]"
                      aria-label="Scroll Disney right"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div
                  ref={disneyScrollRef}
                  className="flex gap-4 sm:gap-6 overflow-x-auto pb-4 pt-1 no-scrollbar scroll-smooth"
                >
                  {disneyList.map((movie) => (
                    <MovieCard
                      key={movie._id}
                      movie={movie}
                      onPlay={openTrailerModal}
                      className="w-56 sm:w-64 md:w-72 lg:w-80 flex-shrink-0"
                    />
                  ))}
                </div>
              </div>
            )}

            {/* 2. Warner Bros. Pictures Shelf */}
            {wbList.length > 0 && (
              <div>
                <div className="flex items-end justify-between mb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-[#60A5FA]/15 border border-[#60A5FA]/30 flex items-center justify-center text-[#60A5FA]">
                      <Shield className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <h3 className="font-manrope text-lg sm:text-xl font-bold text-white">
                        Warner Bros. Pictures
                      </h3>
                      <p className="text-xs text-[#707889]">
                        DC Universe, Nolan epics, and timeless Warner blockbusters ({wbList.length} titles)
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setSelectedStudio('Warner Bros. Pictures')}
                      className="text-xs font-semibold text-[#60A5FA] hover:underline mr-2 cursor-pointer"
                    >
                      Explore WB &rarr;
                    </button>
                    <button
                      onClick={() => scrollShelf(wbScrollRef, 'left')}
                      className="p-2 rounded-xl bg-[#171B25] hover:bg-[#1C2230] text-white/70 hover:text-white border border-white/[0.08]"
                      aria-label="Scroll WB left"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => scrollShelf(wbScrollRef, 'right')}
                      className="p-2 rounded-xl bg-[#171B25] hover:bg-[#1C2230] text-white/70 hover:text-white border border-white/[0.08]"
                      aria-label="Scroll WB right"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div
                  ref={wbScrollRef}
                  className="flex gap-4 sm:gap-6 overflow-x-auto pb-4 pt-1 no-scrollbar scroll-smooth"
                >
                  {wbList.map((movie) => (
                    <MovieCard
                      key={movie._id}
                      movie={movie}
                      onPlay={openTrailerModal}
                      className="w-56 sm:w-64 md:w-72 lg:w-80 flex-shrink-0"
                    />
                  ))}
                </div>
              </div>
            )}

            {/* 3. Universal Pictures Shelf */}
            {universalList.length > 0 && (
              <div>
                <div className="flex items-end justify-between mb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-[#F59E0B]/15 border border-[#F59E0B]/30 flex items-center justify-center text-[#F59E0B]">
                      <Globe className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <h3 className="font-manrope text-lg sm:text-xl font-bold text-white">
                        Universal Pictures
                      </h3>
                      <p className="text-xs text-[#707889]">
                        Academy Award winners, cinematic epics, and thrilling blockbusters ({universalList.length} titles)
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setSelectedStudio('Universal Pictures')}
                      className="text-xs font-semibold text-[#F59E0B] hover:underline mr-2 cursor-pointer"
                    >
                      Explore Universal &rarr;
                    </button>
                    <button
                      onClick={() => scrollShelf(universalScrollRef, 'left')}
                      className="p-2 rounded-xl bg-[#171B25] hover:bg-[#1C2230] text-white/70 hover:text-white border border-white/[0.08]"
                      aria-label="Scroll Universal left"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => scrollShelf(universalScrollRef, 'right')}
                      className="p-2 rounded-xl bg-[#171B25] hover:bg-[#1C2230] text-white/70 hover:text-white border border-white/[0.08]"
                      aria-label="Scroll Universal right"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div
                  ref={universalScrollRef}
                  className="flex gap-4 sm:gap-6 overflow-x-auto pb-4 pt-1 no-scrollbar scroll-smooth"
                >
                  {universalList.map((movie) => (
                    <MovieCard
                      key={movie._id}
                      movie={movie}
                      onPlay={openTrailerModal}
                      className="w-56 sm:w-64 md:w-72 lg:w-80 flex-shrink-0"
                    />
                  ))}
                </div>
              </div>
            )}

            {/* 4. Sony Pictures Entertainment Shelf */}
            {sonyList.length > 0 && (
              <div>
                <div className="flex items-end justify-between mb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-[#EC4899]/15 border border-[#EC4899]/30 flex items-center justify-center text-[#EC4899]">
                      <Film className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <h3 className="font-manrope text-lg sm:text-xl font-bold text-white">
                        Sony Pictures Entertainment
                      </h3>
                      <p className="text-xs text-[#707889]">
                        Columbia Pictures, Spider-Verse franchise, and groundbreaking cinema ({sonyList.length} titles)
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setSelectedStudio('Sony Pictures')}
                      className="text-xs font-semibold text-[#EC4899] hover:underline mr-2 cursor-pointer"
                    >
                      Explore Sony &rarr;
                    </button>
                    <button
                      onClick={() => scrollShelf(sonyScrollRef, 'left')}
                      className="p-2 rounded-xl bg-[#171B25] hover:bg-[#1C2230] text-white/70 hover:text-white border border-white/[0.08]"
                      aria-label="Scroll Sony left"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => scrollShelf(sonyScrollRef, 'right')}
                      className="p-2 rounded-xl bg-[#171B25] hover:bg-[#1C2230] text-white/70 hover:text-white border border-white/[0.08]"
                      aria-label="Scroll Sony right"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div
                  ref={sonyScrollRef}
                  className="flex gap-4 sm:gap-6 overflow-x-auto pb-4 pt-1 no-scrollbar scroll-smooth"
                >
                  {sonyList.map((movie) => (
                    <MovieCard
                      key={movie._id}
                      movie={movie}
                      onPlay={openTrailerModal}
                      className="w-56 sm:w-64 md:w-72 lg:w-80 flex-shrink-0"
                    />
                  ))}
                </div>
              </div>
            )}

            {/* 5. Paramount Pictures Shelf */}
            {paramountList.length > 0 && (
              <div>
                <div className="flex items-end justify-between mb-4">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-lg bg-[#06B6D4]/15 border border-[#06B6D4]/30 flex items-center justify-center text-[#06B6D4]">
                      <Compass className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <h3 className="font-manrope text-lg sm:text-xl font-bold text-white">
                        Paramount Pictures
                      </h3>
                      <p className="text-xs text-[#707889]">
                        Hollywood legends, sci-fi masterpieces, and emotional journeys ({paramountList.length} titles)
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setSelectedStudio('Paramount Pictures')}
                      className="text-xs font-semibold text-[#06B6D4] hover:underline mr-2 cursor-pointer"
                    >
                      Explore Paramount &rarr;
                    </button>
                    <button
                      onClick={() => scrollShelf(paramountScrollRef, 'left')}
                      className="p-2 rounded-xl bg-[#171B25] hover:bg-[#1C2230] text-white/70 hover:text-white border border-white/[0.08]"
                      aria-label="Scroll Paramount left"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => scrollShelf(paramountScrollRef, 'right')}
                      className="p-2 rounded-xl bg-[#171B25] hover:bg-[#1C2230] text-white/70 hover:text-white border border-white/[0.08]"
                      aria-label="Scroll Paramount right"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div
                  ref={paramountScrollRef}
                  className="flex gap-4 sm:gap-6 overflow-x-auto pb-4 pt-1 no-scrollbar scroll-smooth"
                >
                  {paramountList.map((movie) => (
                    <MovieCard
                      key={movie._id}
                      movie={movie}
                      onPlay={openTrailerModal}
                      className="w-56 sm:w-64 md:w-72 lg:w-80 flex-shrink-0"
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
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
            className="flex gap-4 sm:gap-6 overflow-x-auto pb-4 pt-1 no-scrollbar scroll-smooth"
          >
            {topRatedList.map((movie) => (
              <MovieCard
                key={movie._id}
                movie={movie}
                onPlay={openTrailerModal}
                className="w-56 sm:w-64 md:w-72 lg:w-80 flex-shrink-0"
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
            className="flex gap-4 sm:gap-6 overflow-x-auto pb-4 pt-1 no-scrollbar scroll-smooth"
          >
            {recentlyAddedList.map((movie) => (
              <MovieCard
                key={movie._id}
                movie={movie}
                onPlay={openTrailerModal}
                className="w-56 sm:w-64 md:w-72 lg:w-80 flex-shrink-0"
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
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-4 pb-4 border-b border-white/[0.08]">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#D9A441] uppercase tracking-wider mb-1">
              <Clapperboard className="w-3.5 h-3.5" />
              <span>Full Filmography</span>
            </div>
            <h2 className="font-manrope text-2xl sm:text-3xl font-bold text-white tracking-tight">
              {selectedSeries !== 'All'
                ? `${selectedSeries} Collection`
                : selectedUniverse !== 'All'
                ? `${selectedUniverse} Collection`
                : selectedStudio !== 'All'
                ? `${selectedStudio} Collection`
                : selectedGenre === 'All'
                ? 'Popular & Complete Collection'
                : `${selectedGenre} Films`}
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
                className="px-2.5 py-1 rounded-lg bg-[#171B25] hover:bg-[#1C2230] text-[#D9A441] border border-white/[0.08] transition-colors cursor-pointer"
              >
                Clear Filters ({activeFilterCount})
              </button>
            )}
          </div>
        </div>

        {/* Studio & Universe Quick-Filter Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-3 no-scrollbar">
          <span className="text-xs text-[#707889] font-medium mr-1 flex items-center gap-1.5 flex-shrink-0">
            <Building2 className="w-3.5 h-3.5 text-[#D9A441]" /> Hubs & Studios:
          </span>
          <button
            onClick={() => {
              setSelectedStudio('All');
              setSelectedUniverse('All');
            }}
            className={`px-3 py-1 rounded-full text-xs font-semibold transition-all whitespace-nowrap cursor-pointer flex-shrink-0 ${
              selectedStudio === 'All' && selectedUniverse === 'All'
                ? 'bg-[#D9A441] text-[#090B10]'
                : 'bg-[#171B25] text-[#A1A8B7] hover:text-white border border-white/[0.08]'
            }`}
          >
            All
          </button>

          {/* Franchise Universes */}
          <button
            onClick={() => {
              setSelectedStudio('All');
              setSelectedUniverse(selectedUniverse === 'Marvel Studios' ? 'All' : 'Marvel Studios');
            }}
            className={`px-3 py-1 rounded-full text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex-shrink-0 flex items-center gap-1.5 ${
              selectedUniverse === 'Marvel Studios'
                ? 'bg-[#E62429] text-white shadow-[0_0_12px_rgba(230,36,41,0.5)]'
                : 'bg-[#171B25] text-[#EF4444] hover:bg-[#EF4444]/15 border border-[#EF4444]/30'
            }`}
          >
            <img src="/logos/marvel-studios.svg" alt="Marvel" className="h-3.5 max-w-[50px] object-contain" />
            <span>Marvel Studios</span>
          </button>
          <button
            onClick={() => {
              setSelectedStudio('All');
              setSelectedUniverse(selectedUniverse === 'DC Studios' ? 'All' : 'DC Studios');
            }}
            className={`px-3 py-1 rounded-full text-xs font-bold transition-all whitespace-nowrap cursor-pointer flex-shrink-0 flex items-center gap-1.5 ${
              selectedUniverse === 'DC Studios'
                ? 'bg-[#0078F0] text-white shadow-[0_0_12px_rgba(0,120,240,0.5)]'
                : 'bg-[#171B25] text-[#3B82F6] hover:bg-[#3B82F6]/15 border border-[#3B82F6]/30'
            }`}
          >
            <img src="/logos/dc-studios.svg" alt="DC" className="h-3.5 max-w-[28px] object-contain" />
            <span>DC Studios</span>
          </button>

          {/* Production Studios */}
          {STUDIO_COLLECTIONS.map((st) => (
            <button
              key={st.id}
              onClick={() => {
                setSelectedUniverse('All');
                setSelectedStudio(selectedStudio === st.id ? 'All' : st.id);
              }}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition-all whitespace-nowrap cursor-pointer flex-shrink-0 ${
                selectedStudio === st.id && selectedUniverse === 'All'
                  ? 'bg-[#D9A441] text-[#090B10]'
                  : 'bg-[#171B25] text-[#A1A8B7] hover:text-white border border-white/[0.08]'
              }`}
            >
              {st.shortName}
            </button>
          ))}
        </div>

        {/* Content Type Toggle & Series Sagas Bar */}
        <div className="flex flex-wrap items-center gap-2 pb-4 mb-4 border-b border-white/[0.06]">
          <div className="inline-flex items-center p-1 rounded-xl bg-[#171B25] border border-white/[0.08] mr-2">
            <button
              onClick={() => setSelectedContentType('all')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                selectedContentType === 'all'
                  ? 'bg-[#D9A441] text-[#090B10] shadow'
                  : 'text-[#A1A8B7] hover:text-white'
              }`}
            >
              All Titles
            </button>
            <button
              onClick={() => setSelectedContentType('movie')}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                selectedContentType === 'movie'
                  ? 'bg-[#D9A441] text-[#090B10] shadow'
                  : 'text-[#A1A8B7] hover:text-white'
              }`}
            >
              Movies Only
            </button>
            <button
              onClick={() => setSelectedContentType('series')}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                selectedContentType === 'series'
                  ? 'bg-[#8B5CF6] text-white shadow'
                  : 'text-[#8B5CF6] hover:text-white'
              }`}
            >
              <Tv className="w-3.5 h-3.5" />
              <span>Series & TV ({tvSeriesList.length})</span>
            </button>
          </div>

          {/* Series Sagas Quick Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <span className="text-[11px] text-[#707889] font-medium mr-1 flex items-center gap-1 flex-shrink-0">
              <Layers className="w-3 h-3 text-[#D9A441]" /> Sagas:
            </span>
            {SERIES_COLLECTIONS.map((ser) => (
              <button
                key={ser.id}
                onClick={() => setSelectedSeries(selectedSeries === ser.id ? 'All' : ser.id)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all whitespace-nowrap cursor-pointer flex-shrink-0 ${
                  selectedSeries === ser.id
                    ? 'bg-[#D9A441] text-[#090B10] font-bold'
                    : 'bg-[#171B25] text-[#A1A8B7] hover:text-white border border-white/[0.06]'
                }`}
              >
                {ser.shortName}
              </button>
            ))}
          </div>
        </div>

        {/* Responsive Poster Grid (Full Screen Expansion) */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-5 sm:gap-6 lg:gap-7">
            {Array(12)
              .fill(0)
              .map((_, i) => (
                <CardSkeleton key={i} />
              ))}
          </div>
        ) : filteredMovies.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-5 sm:gap-6 lg:gap-7">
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
              {selectedStudio !== 'All' && selectedGenre !== 'All'
                ? `We couldn't find any films matching ${selectedGenre} produced by ${selectedStudio}.`
                : selectedStudio !== 'All'
                ? `We couldn't find any films produced by ${selectedStudio}.`
                : `We couldn't find any films matching "${selectedGenre}".`}
              {' '}Try clearing filters to explore the rest of the library.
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

      {/* ─────────────────────────────────────────────────────────────
          11. ADMIN CINEMATIC UNIVERSE & FRANCHISE BARS MANAGER MODAL
      ───────────────────────────────────────────────────────────── */}
      <AdminUniverseModal
        isOpen={isUniverseModalOpen}
        onClose={() => setIsUniverseModalOpen(false)}
        onUpdated={fetchUniverseBars}
      />
    </div>
  );
};

export default MoviesPage;
