import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { safeExternalUrl, toGoogleDriveDownloadUrl } from '../../utils/url';
import {
  Play,
  Pause,
  Bookmark,
  Star,
  Clock,
  Calendar,
  Users,
  Award,
  ArrowLeft,
  Download,
  Film,
  Volume2,
  VolumeX,
  Tv,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  X,
  Sparkles,
  Maximize2,
  Globe,
  Languages,
  ShieldCheck,
  Camera,
  Info,
  Layers,
  Clapperboard,
  HardDrive,
  Music,
  Disc,
  Mic2,
  Settings
} from 'lucide-react';
import API from '../../services/api';
import { useLibrary } from '../../context/LibraryContext';
import { useAuth } from '../../context/AuthContext';
import { useMusicPlayer } from '../../context/MusicPlayerContext';
import MovieCard from '../../components/cards/MovieCard';
import MediaPlayer from '../../components/players/MediaPlayer';
import PageLoader from '../../components/common/PageLoader';
import SafeImage from '../../components/common/SafeImage';

const DEFAULT_PEOPLE_FALLBACK = {
  'keerthiswaran': {
    name: 'Keerthiswaran',
    image: 'https://nettv4u.com/imagine/14-05-2025/keerthiswaran.png',
    role: 'Director & Writer',
    details: 'Screenplay & Direction',
    department: 'Directing'
  },
  'pradeep ranganathan': {
    name: 'Pradeep Ranganathan',
    image: 'https://m.media-amazon.com/images/M/MV5BNzA1NTFlMjgtM2Q5Ni00MmFmLWFhMDktOTgwNzFhZDMyY2I1XkEyXkFqcGc@._V1_FMjpg_UX600_.jpg',
    role: 'Lead Actor',
    character: 'Agan',
    department: 'Starring Artist'
  },
  'mamitha baiju': {
    name: 'Mamitha Baiju',
    image: 'https://m.media-amazon.com/images/M/MV5BNGUwNTU2ZDItOTVjZi00OGY1LThkY2YtOWNhNGNiMTQ4NGRiXkEyXkFqcGc@._V1_FMjpg_UX600_.jpg',
    role: 'Lead Actress',
    character: 'Kural',
    department: 'Starring Artist'
  },
  'neha shetty': {
    name: 'Neha Shetty',
    image: 'https://m.media-amazon.com/images/M/MV5BZjhlMzFmOTktYmUxNi00NzUzLWE2ZDEtN2YxOTg2ZTliYzMzXkEyXkFqcGc@._V1_FMjpg_UX600_.jpg',
    role: 'Supporting Lead',
    character: 'Suji',
    department: 'Starring Artist'
  },
  'bill skarsgard': {
    name: 'Bill Skarsgård',
    image: 'https://m.media-amazon.com/images/M/MV5BMTY0Nzg3ODU3Ml5BMl5BanBnXkFtZTgwMDUyODc5ODE@._V1_FMjpg_UX600_.jpg',
    role: 'Lead Actor',
    character: 'Pennywise',
    department: 'Starring Artist'
  },
  'bill skarsgård': {
    name: 'Bill Skarsgård',
    image: 'https://m.media-amazon.com/images/M/MV5BMTY0Nzg3ODU3Ml5BMl5BanBnXkFtZTgwMDUyODc5ODE@._V1_FMjpg_UX600_.jpg',
    role: 'Lead Actor',
    character: 'Pennywise',
    department: 'Starring Artist'
  },
  'andy muschietti': {
    name: 'Andy Muschietti',
    image: 'https://m.media-amazon.com/images/M/MV5BNzU1NTE3NTgtZTQ3YS00NjIzLWFiMGQtYTYzYTA0ZmFlYmVkXkEyXkFqcGc@._V1_FMjpg_UX600_.jpg',
    role: 'Director',
    details: 'Direction & Vision',
    department: 'Directing'
  },
  'anthony russo, joe russo': {
    name: 'Anthony Russo & Joe Russo',
    image: 'https://m.media-amazon.com/images/M/MV5BMTc2NjM5MTM0Ml5BMl5BanBnXkFtZTgwMTY3ODczNjM@._V1_FMjpg_UX600_.jpg',
    role: 'Directors',
    details: 'Direction & Story',
    department: 'Directing'
  },
  'christopher nolan': {
    name: 'Christopher Nolan',
    image: 'https://m.media-amazon.com/images/M/MV5BMTY3NTY0NjE1OV5BMl5BanBnXkFtZTcwNTg5NjEzNA@@._V1_FMjpg_UX600_.jpg',
    role: 'Director & Writer',
    details: 'Screenplay & Direction',
    department: 'Directing'
  },
  'cillian murphy': {
    name: 'Cillian Murphy',
    image: 'https://m.media-amazon.com/images/M/MV5BNWM3NTg0NGYtNTFmYS00OWY1LTlkNTgtNzZlMWY4OGRmMmEzXkEyXkFqcGc@._V1_FMjpg_UX600_.jpg',
    role: 'Lead Actor',
    character: 'J. Robert Oppenheimer',
    department: 'Starring Artist'
  },
  'robert downey jr.': {
    name: 'Robert Downey Jr.',
    image: 'https://m.media-amazon.com/images/M/MV5BNzg1MTUyNDYxOF5BMl5BanBnXkFtZTgwNTQ4MTE2MjE@._V1_FMjpg_UX600_.jpg',
    role: 'Lead Actor',
    character: 'Tony Stark / Iron Man',
    department: 'Starring Artist'
  },
  'chris evans': {
    name: 'Chris Evans',
    image: 'https://m.media-amazon.com/images/M/MV5BMTU2NTg1OTQzMF5BMl5BanBnXkFtZTcwNjIyMjkyMg@@._V1_FMjpg_UX600_.jpg',
    role: 'Lead Actor',
    character: 'Steve Rogers / Captain America',
    department: 'Starring Artist',
    bio: 'American actor widely known for portraying Steve Rogers / Captain America in the Marvel Cinematic Universe.'
  },
  'jon favreau': {
    name: 'Jon Favreau',
    image: 'https://m.media-amazon.com/images/M/MV5BNjM2NjIzMDk4N15BMl5BanBnXkFtZTgwODk0NjI1MjE@._V1_FMjpg_UX600_.jpg',
    role: 'Director & Actor',
    character: 'Happy Hogan',
    details: 'Direction & Executive Production',
    department: 'Directing',
    bio: 'American filmmaker and actor who launched the Marvel Cinematic Universe by directing Iron Man and Iron Man 2.'
  },
  'gwyneth paltrow': {
    name: 'Gwyneth Paltrow',
    image: 'https://m.media-amazon.com/images/M/MV5BNzIxOTQ3NTYtM2E1NS00ODZhLTgyYzAtOWZlOTc2YzQ0YzA4XkEyXkFqcGc@._V1_FMjpg_UX600_.jpg',
    role: 'Lead Actress',
    character: 'Pepper Potts',
    department: 'Starring Artist',
    bio: 'Academy Award-winning actress known for her role as Pepper Potts across the Iron Man and Avengers films.'
  },
  'jeff bridges': {
    name: 'Jeff Bridges',
    image: 'https://m.media-amazon.com/images/M/MV5BNTU1NjM4MDYzMl5BMl5BanBnXkFtZTcwMjIwMjMyMw@@._V1_FMjpg_UX600_.jpg',
    role: 'Supporting Lead',
    character: 'Obadiah Stane / Iron Monger',
    department: 'Starring Artist',
    bio: 'Academy Award-winning actor known for Iron Man, The Big Lebowski, and Crazy Heart.'
  },
  'terrence howard': {
    name: 'Terrence Howard',
    image: 'https://m.media-amazon.com/images/M/MV5BMTk3NTY4NDQ3N15BMl5BanBnXkFtZTcwOTk5MTk0Mw@@._V1_FMjpg_UX600_.jpg',
    role: 'Supporting Lead',
    character: 'Col. James "Rhodey" Rhodes',
    department: 'Starring Artist',
    bio: 'Academy Award-nominated actor known for Iron Man, Hustle & Flow, and Crash.'
  }
};

const MovieDetailsPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { isSaved, toggleSave } = useLibrary();
  const { currentTrack, isPlaying, playTrack, togglePlay } = useMusicPlayer();
  const isAdmin = user?.role === 'admin' || user?.role === 'super_admin' || user?.role === 'content_manager';

  const [movie, setMovie] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [movieSongs, setMovieSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeMedia, setActiveMedia] = useState(null);
  const directVideoRef = useRef(null);
  const trailerIframeRef = useRef(null);

  // Default trailer audio to autoplay unmuted unless user preference has explicitly muted it
  const [isMuted, setIsMuted] = useState(() => {
    return localStorage.getItem('vibe_autoplay_trailer_audio') === 'false';
  });
  // Trailer sound button in header is hidden by default; can be enabled in User Settings
  const [showAudioButton, setShowAudioButton] = useState(() => {
    return localStorage.getItem('vibe_show_trailer_sound_btn') === 'true';
  });
  const [autoplayVideo, setAutoplayVideo] = useState(() => {
    return localStorage.getItem('vibe_ambient_trailer_video') !== 'false';
  });
  const [isTrailerPlaying, setIsTrailerPlaying] = useState(true);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [castCrewFilter, setCastCrewFilter] = useState('all');
  const [selectedPerson, setSelectedPerson] = useState(null);

  // Helper to dispatch commands specifically to the trailer iframe
  const sendYouTubeCommand = (func, args = []) => {
    try {
      if (trailerIframeRef.current?.contentWindow) {
        trailerIframeRef.current.contentWindow.postMessage(
          JSON.stringify({ event: 'command', func, args }),
          '*'
        );
      } else {
        const iframes = document.querySelectorAll('iframe');
        iframes.forEach((f) => {
          f.contentWindow?.postMessage(
            JSON.stringify({ event: 'command', func, args }),
            '*'
          );
        });
      }
    } catch (e) {}
  };

  // Complete trailer stop helper (pauses, mutes, and halts audio/video)
  const stopTrailer = () => {
    try {
      sendYouTubeCommand('pauseVideo', []);
      sendYouTubeCommand('mute', []);
      sendYouTubeCommand('stopVideo', []);
      if (directVideoRef.current) {
        directVideoRef.current.pause();
        directVideoRef.current.muted = true;
      }
      setIsTrailerPlaying(false);
      setIsMuted(true);
    } catch (e) {}
  };

  const toggleTrailerPlay = () => {
    if (isTrailerPlaying) {
      sendYouTubeCommand('pauseVideo', []);
      if (directVideoRef.current) {
        directVideoRef.current.pause();
      }
      setIsTrailerPlaying(false);
    } else {
      sendYouTubeCommand('playVideo', []);
      if (directVideoRef.current) {
        directVideoRef.current.play().catch(() => {});
      }
      setIsTrailerPlaying(true);
    }
  };

  const handleUnmute = () => {
    if (activeMedia) return;
    setIsMuted(false);
    sendYouTubeCommand('unMute', []);
    sendYouTubeCommand('setVolume', [100]);
    sendYouTubeCommand('playVideo', []);
    if (directVideoRef.current) {
      directVideoRef.current.muted = false;
      directVideoRef.current.volume = 1;
      directVideoRef.current.play().catch(() => {});
    }
  };

  const handleMute = () => {
    setIsMuted(true);
    sendYouTubeCommand('mute', []);
    if (directVideoRef.current) {
      directVideoRef.current.muted = true;
    }
  };

  const toggleTrailerSound = () => {
    if (isMuted) {
      handleUnmute();
    } else {
      handleMute();
    }
  };

  // Pause and mute trailer completely whenever movie playback modal is opened
  useEffect(() => {
    if (activeMedia) {
      stopTrailer();
      // Also pause global background music player if active
      if (isPlaying && typeof togglePlay === 'function') {
        togglePlay();
      }
    }
  }, [activeMedia]);

  // Synchronize settings live if changed in settings tab or another window
  useEffect(() => {
    const handleSettingsSync = () => {
      const savedAudio = localStorage.getItem('vibe_autoplay_trailer_audio');
      setIsMuted(savedAudio === 'false');
      setShowAudioButton(localStorage.getItem('vibe_show_trailer_sound_btn') === 'true');
      const savedVideo = localStorage.getItem('vibe_ambient_trailer_video');
      setAutoplayVideo(savedVideo !== 'false');
    };

    window.addEventListener('vibe-settings-updated', handleSettingsSync);
    window.addEventListener('storage', handleSettingsSync);
    return () => {
      window.removeEventListener('vibe-settings-updated', handleSettingsSync);
      window.removeEventListener('storage', handleSettingsSync);
    };
  }, []);

  // Ensure trailer audio autoplays unmuted unless muted or movie is actively playing
  useEffect(() => {
    if (!isMuted && !activeMedia) {
      const triggerAudio = () => {
        if (activeMedia) return;
        sendYouTubeCommand('unMute', []);
        sendYouTubeCommand('setVolume', [100]);
        sendYouTubeCommand('playVideo', []);
        if (directVideoRef.current) {
          directVideoRef.current.muted = false;
          directVideoRef.current.volume = 1;
          directVideoRef.current.play().catch(() => {});
        }
      };

      const t1 = setTimeout(triggerAudio, 400);
      const t2 = setTimeout(triggerAudio, 1200);
      const t3 = setTimeout(triggerAudio, 2500);

      // In case the browser requires user gesture to activate cross-origin audio:
      const handleUserGesture = (e) => {
        // Do NOT trigger trailer sound if user is clicking to play the movie or open media
        if (activeMedia || e?.target?.closest('button') || e?.target?.closest('a')) {
          return;
        }
        triggerAudio();
      };
      window.addEventListener('click', handleUserGesture, { once: true });
      window.addEventListener('pointerdown', handleUserGesture, { once: true });
      window.addEventListener('keydown', handleUserGesture, { once: true });
      window.addEventListener('scroll', handleUserGesture, { once: true });

      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
        clearTimeout(t3);
        window.removeEventListener('click', handleUserGesture);
        window.removeEventListener('pointerdown', handleUserGesture);
        window.removeEventListener('keydown', handleUserGesture);
        window.removeEventListener('scroll', handleUserGesture);
      };
    }
  }, [isMuted, movie, activeMedia]);

  useEffect(() => {
    const fetchMovie = async () => {
      try {
        setLoading(true);
        const res = await API.get(`/movies/${id}`);
        if (res.data.success) {
          const currentMovie = res.data.data;
          setMovie(currentMovie);

          // Fetch original songs of this movie from the music catalog
          try {
            const songsRes = await API.get(`/music/songs?search=${encodeURIComponent(currentMovie.title)}`);
            if (songsRes.data?.success && songsRes.data.data && songsRes.data.data.length > 0) {
              setMovieSongs(songsRes.data.data);
            }
          } catch (e) {
            console.error('[Movie Songs Fetch Error]', e);
          }

          let sim = res.data.similar || [];
          if (!sim || sim.length < 12) {
            // Fetch fallback movies so recommended section is always vibrant & completely fills the grid
            try {
              const allRes = await API.get('/movies?limit=24');
              if (allRes.data?.success && allRes.data.data) {
                const existing = new Set([currentMovie._id, ...sim.map((m) => m._id)]);
                const additions = allRes.data.data.filter((m) => !existing.has(m._id));
                sim = [...sim, ...additions].slice(0, 18);
              }
            } catch (e) {}
          }
          setSimilar(sim);
        }
      } catch (err) {
        console.error('[Movie Details Error]', err);
      } finally {
        setLoading(false);
      }
    };
    fetchMovie();
    window.scrollTo(0, 0);
  }, [id]);

  // Extract YouTube ID for hero background trailer (plays 1 time without looping)
  const getTrailerVideoId = (url) => {
    if (!url) return null;
    const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/);
    return match ? match[1] : null;
  };

  const ytTrailerId = movie ? getTrailerVideoId(movie.trailerUrl) : null;
  const isDirectVideo = movie?.trailerUrl && /\.(mp4|webm|ogg|m3u8)(\?|$)/i.test(movie.trailerUrl);

  // Screenshots collection for movie stills gallery
  const screenshots = (movie?.screenshots && movie.screenshots.length > 0)
    ? movie.screenshots
    : [
        movie?.backdropUrl,
        ytTrailerId ? `https://img.youtube.com/vi/${ytTrailerId}/maxresdefault.jpg` : null,
        ytTrailerId ? `https://img.youtube.com/vi/${ytTrailerId}/hqdefault.jpg` : null,
        ytTrailerId ? `https://img.youtube.com/vi/${ytTrailerId}/sddefault.jpg` : null,
        movie?.posterUrl
      ].filter(Boolean);

  const handlePrevScreenshot = (e) => {
    e.stopPropagation();
    setLightboxIndex((prev) => (prev > 0 ? prev - 1 : screenshots.length - 1));
  };

  const handleNextScreenshot = (e) => {
    e.stopPropagation();
    setLightboxIndex((prev) => (prev < screenshots.length - 1 ? prev + 1 : 0));
  };

  // Keyboard navigation for screenshot lightbox
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (lightboxIndex === null) return;
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowLeft') setLightboxIndex((prev) => (prev > 0 ? prev - 1 : screenshots.length - 1));
      if (e.key === 'ArrowRight') setLightboxIndex((prev) => (prev < screenshots.length - 1 ? prev + 1 : 0));
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, screenshots.length]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 min-h-[75vh] flex items-center justify-center">
        <PageLoader text="FETCHING MOVIE EXPERIENCE..." />
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6">
        <h2 className="text-2xl font-bold text-white mb-2">Movie Not Found</h2>
        <Link to="/movies" className="text-sm font-semibold text-[#6366F1] hover:underline">
          &larr; Back to Movies
        </Link>
      </div>
    );
  }

  const saved = isSaved('movie', movie._id);

  return (
    <div className="min-h-screen pb-32">
      {/* 1. CINEMATIC HERO WITH LIVE TRAILER BACKGROUND */}
      <section className="relative w-full min-h-[76vh] flex items-end overflow-hidden">
        {/* Background Layer: Live Video Trailer (Plays once on page open, no loop) / High-Res Backdrop */}
        <div className="absolute inset-0 pointer-events-none select-none overflow-hidden bg-black">
          {autoplayVideo && ytTrailerId && !activeMedia ? (
            <div className="absolute inset-0 w-full h-full overflow-hidden">
              <iframe
                ref={trailerIframeRef}
                src={`https://www.youtube.com/embed/${ytTrailerId}?autoplay=1&mute=${isMuted ? 1 : 0}&controls=0&playsinline=1&rel=0&showinfo=0&modestbranding=1&enablejsapi=1&origin=${typeof window !== 'undefined' ? encodeURIComponent(window.location.origin) : ''}&iv_load_policy=3&disablekb=1`}
                title={`${movie.title} Hero Trailer Background`}
                className="w-[140%] h-[140%] -translate-x-[15%] -translate-y-[15%] object-cover opacity-95 transition-opacity duration-700"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                tabIndex="-1"
              />
            </div>
          ) : autoplayVideo && isDirectVideo && !activeMedia ? (
            <video
              ref={directVideoRef}
              src={movie.trailerUrl}
              autoPlay
              muted={isMuted}
              playsInline
              className="w-full h-full object-cover opacity-95"
            />
          ) : (
            <img
              src={movie.backdropUrl}
              alt={movie.title}
              className="w-full h-full object-cover object-top opacity-85"
            />
          )}

          {/* Cinematic Ambient Overlays: Bright & Vivid on Right, Smooth Legibility on Left & Bottom */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#06080D] via-[#06080D]/40 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#06080D] via-[#06080D]/80 via-35% to-transparent" />
        </div>

        {/* Back Link */}
        <Link
          to="/movies"
          className="absolute top-20 sm:top-24 left-4 sm:left-6 z-30 flex items-center gap-1.5 px-4 py-2 rounded-xl liquid-glass text-xs font-semibold text-white/90 hover:text-white transition-all active:scale-95 border border-white/15"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>All Movies</span>
        </Link>

        {/* Hero Content Container */}
        <div className="relative w-full px-4 sm:px-8 lg:px-12 xl:px-16 py-12 z-10">
          <div className="flex flex-col md:flex-row gap-8 items-start">
            {/* Poster Card */}
            <div className="w-48 sm:w-60 flex-shrink-0 rounded-2xl overflow-hidden liquid-glass-elevated border border-white/20 shadow-2xl group relative">
              <SafeImage
                src={movie.posterUrl}
                alt={movie.title}
                type="movie"
                className="w-full aspect-[2/3] object-cover group-hover:scale-105 transition-transform duration-500"
              />
            </div>

            {/* Info Column */}
            <div className="flex-1 space-y-4">
              {/* Badges Row */}
              <div className="flex flex-wrap items-center gap-2">
                {movie.genres?.map((g) => (
                  <span
                    key={g}
                    className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-white/10 text-white/80 border border-white/10"
                  >
                    {g}
                  </span>
                ))}
                <span className="px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-white/5 text-amber-300 border border-white/10">
                  U/A 13+
                </span>
                <span className="px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-cyan-500/10 text-cyan-300 border border-cyan-500/25">
                  Dolby 5.1
                </span>
              </div>

              {/* Title */}
              <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
                {movie.title}
              </h1>

              {/* Meta stats */}
              <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-white/70">
                <div className="flex items-center gap-1 text-[#FFC900] font-bold">
                  <Star className="w-4 h-4 fill-[#FFC900]" />
                  <span>{movie.rating}</span>
                  <span className="text-white/60 font-normal">({movie.ratingSource || 'IMDb'})</span>
                </div>
                <span>•</span>
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4 text-white/60" />
                  <span>{movie.duration}</span>
                </div>
                <span>•</span>
                <div className="flex items-center gap-1">
                  <Calendar className="w-4 h-4 text-white/60" />
                  <span>{movie.releaseYear}</span>
                </div>
                <span>•</span>
                <span className="text-white/60">{movie.studio || 'Independent Studio'}</span>
              </div>

              {/* Description */}
              <p className="text-sm sm:text-base text-white/70 leading-relaxed max-w-3xl">
                {movie.description}
              </p>

              {/* Cast & Director Quick Overview */}
              <div className="pt-1 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-white/70 max-w-2xl">
                <div>
                  <span className="font-bold text-white block mb-0.5 uppercase tracking-wider text-[11px] font-mono">
                    Director
                  </span>
                  <span className="text-white/90 font-medium">{movie.director || 'TBA'}</span>
                </div>
                <div>
                  <span className="font-bold text-white block mb-0.5 uppercase tracking-wider text-[11px] font-mono">
                    Starring Cast
                  </span>
                  <span className="text-white/90 font-medium">{movie.cast?.join(', ') || 'TBA'}</span>
                </div>
              </div>

              {/* CTA Action Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-3">
                {Boolean((movie.videoUrl && movie.videoUrl.trim()) || (movie.downloadUrl && movie.downloadUrl.trim())) && (
                  <button
                    onClick={() => {
                      stopTrailer();
                      setActiveMedia({
                        title: movie.title,
                        subtitle: `${movie.releaseYear} • ${movie.duration} • 1080p Full HD`,
                        videoUrl: movie.videoUrl || movie.downloadUrl,
                        downloadUrl: movie.downloadUrl || ''
                      });
                    }}
                    className="px-7 py-3.5 rounded-2xl bg-[#6366F1] hover:bg-[#7577F5] text-white font-extrabold text-sm sm:text-base flex items-center gap-2.5 shadow-[0_0_25px_rgba(99,102,241,0.4)] transition-all active:scale-95 cursor-pointer"
                  >
                    <Play className="w-5 h-5 fill-white" />
                    <span>Watch Now</span>
                  </button>
                )}

                {movie.trailerUrl && (
                  <button
                    onClick={() => {
                      stopTrailer();
                      setActiveMedia({
                        title: `${movie.title} — Official Trailer`,
                        subtitle: `${movie.releaseYear} • Official Trailer`,
                        videoUrl: movie.trailerUrl,
                        downloadUrl: ''
                      });
                    }}
                    className="px-6 py-3.5 rounded-2xl liquid-glass font-bold text-sm sm:text-base flex items-center gap-2 border border-amber-400/40 text-amber-300 hover:bg-amber-400/10 transition-all active:scale-95 cursor-pointer"
                  >
                    <Film className="w-4 h-4" />
                    <span>Watch Trailer</span>
                  </button>
                )}

                {/* Mute Trailer Audio Control (Positioned nearby left of Download button) */}
                {Boolean(ytTrailerId || isDirectVideo) && (
                  <button
                    onClick={toggleTrailerSound}
                    className={`px-5 py-3.5 rounded-2xl liquid-glass font-bold text-sm sm:text-base flex items-center gap-2.5 border transition-all active:scale-95 cursor-pointer ${
                      isMuted
                        ? 'border-white/20 text-white/70 hover:text-white hover:bg-white/10'
                        : 'border-[#39FF88]/40 text-[#39FF88] bg-[#39FF88]/10 hover:bg-[#39FF88]/20 shadow-[0_0_20px_rgba(57,255,136,0.15)]'
                    }`}
                    title={isMuted ? 'Unmute Trailer Audio' : 'Mute Trailer Audio'}
                  >
                    {isMuted ? (
                      <>
                        <VolumeX className="w-4 h-4 text-amber-300" />
                        <span>Unmute Audio</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="w-4 h-4 text-[#39FF88] animate-pulse" />
                        <span>Mute Audio</span>
                      </>
                    )}
                  </button>
                )}

                {safeExternalUrl(toGoogleDriveDownloadUrl(movie.downloadUrl || movie.videoUrl)) && (
                  <a
                    href={safeExternalUrl(toGoogleDriveDownloadUrl(movie.downloadUrl || movie.videoUrl))}
                    target="_blank"
                    rel="noopener noreferrer"
                    download
                    className="px-6 py-3.5 rounded-2xl bg-[#39FF88]/15 hover:bg-[#39FF88]/25 text-[#39FF88] font-extrabold text-sm sm:text-base flex items-center gap-2.5 border border-[#39FF88]/40 shadow-[0_0_20px_rgba(57,255,136,0.15)] transition-all active:scale-95 cursor-pointer"
                    title="Download Movie"
                  >
                    <Download className="w-4 h-4 text-[#39FF88]" />
                    <span>Download Video</span>
                  </a>
                )}

                <button
                  onClick={() => toggleSave('movie', movie)}
                  className={`px-5 py-3.5 rounded-2xl liquid-glass font-bold text-sm sm:text-base flex items-center gap-2 border transition-all active:scale-95 cursor-pointer ${
                    saved
                      ? 'border-[#6366F1] text-[#6366F1] bg-[#6366F1]/10'
                      : 'border-white/20 text-white hover:bg-white/10'
                  }`}
                >
                  <Bookmark className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
                  <span>{saved ? 'In Watchlist' : 'Add to Watchlist'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CAST & CREW SHOWCASE */}
      <section className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 mt-14">
        {(() => {
          const rawDirector = (movie.director || '').trim();
          const hasValidDirector = rawDirector && rawDirector.toLowerCase() !== 'unknown';
          const directorName = hasValidDirector ? rawDirector : (movie.directorImage ? 'Film Director' : 'Director');
          const directorFallback = DEFAULT_PEOPLE_FALLBACK[directorName.toLowerCase().trim()] || {};
          const directorImage = movie.directorImage || directorFallback.image || '';
          const directorRole = movie.directorRole || directorFallback.role || 'Director & Writer';
          const directorDetails = movie.directorDetails || directorFallback.details || 'Screenplay & Direction';
          const directorBio = movie.directorBio || directorFallback.bio || '';

          const directorCard = (hasValidDirector || directorImage) ? [{
            name: directorName,
            image: directorImage,
            role: directorRole,
            details: directorDetails,
            department: 'Directing',
            bio: directorBio,
            type: 'crew'
          }] : [];

          const extraCrewList = (Array.isArray(movie.crewMembers) ? movie.crewMembers : []).map((c) => {
            const name = typeof c === 'string' ? c : c.name;
            const fallback = DEFAULT_PEOPLE_FALLBACK[(name || '').toLowerCase().trim()] || {};
            return {
              name,
              image: c.image || fallback.image || '',
              role: c.role || fallback.role || 'Crew',
              details: c.details || fallback.details || 'Production & Creative',
              department: c.department || fallback.department || 'Production',
              bio: c.bio || fallback.bio || '',
              type: 'crew'
            };
          }).filter(c => c.name);

          const rawCastList = (movie.castMembers && movie.castMembers.length > 0)
            ? movie.castMembers
            : (movie.cast && movie.cast.length > 0 ? movie.cast : []);

          const castList = rawCastList.map((item, idx) => {
            const name = typeof item === 'string' ? item : item.name;
            const fallback = DEFAULT_PEOPLE_FALLBACK[(name || '').toLowerCase().trim()] || {};
            const defaultRoles = ['Lead Actor', 'Lead Actress', 'Supporting Lead', 'Featured Cast'];
            return {
              name,
              image: (typeof item === 'object' && item.image) ? item.image : (fallback.image || ''),
              role: (typeof item === 'object' && item.role) ? item.role : (fallback.role || defaultRoles[idx] || 'Starring Artist'),
              character: (typeof item === 'object' && item.character) ? item.character : (fallback.character || ''),
              department: (typeof item === 'object' && item.department) ? item.department : (fallback.department || 'Starring Artist'),
              bio: (typeof item === 'object' && item.bio) ? item.bio : (fallback.bio || ''),
              type: 'cast'
            };
          }).filter(c => c.name);

          const crewCombined = [...directorCard, ...extraCrewList];
          const allCombined = [...crewCombined, ...castList];
          const displayedPeople = castCrewFilter === 'cast'
            ? castList
            : castCrewFilter === 'crew'
              ? crewCombined
              : allCombined;

          return (
            <>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div className="space-y-1">
                  <h3 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2.5">
                    <Users className="w-6 h-6 text-[#6366F1]" />
                    <span>Cast & Crew</span>
                    <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-white/10 text-white/70">
                      {allCombined.length}
                    </span>
                  </h3>
                  <p className="text-xs sm:text-sm text-white/50">
                    The creative talent, directors, writers, and leading actors behind {movie.title}. Click any card for full details.
                  </p>
                </div>

                {/* Filter Tabs */}
                <div className="flex items-center gap-1.5 p-1 rounded-xl bg-white/[0.04] border border-white/10 self-start sm:self-auto">
                  {[
                    { key: 'all', label: `All (${allCombined.length})` },
                    { key: 'cast', label: `Cast (${castList.length})` },
                    { key: 'crew', label: `Crew (${crewCombined.length})` }
                  ].map((tab) => (
                    <button
                      key={tab.key}
                      type="button"
                      onClick={() => setCastCrewFilter(tab.key)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                        castCrewFilter === tab.key
                          ? 'bg-[#6366F1] text-white shadow-[0_0_15px_rgba(99,102,241,0.4)]'
                          : 'text-white/60 hover:text-white hover:bg-white/5'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {displayedPeople.length === 0 ? (
                <div className="p-8 rounded-2xl liquid-glass border border-white/10 text-center text-sm text-white/50">
                  No {castCrewFilter} details added for this title yet.
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {displayedPeople.map((person, idx) => {
                    const isCrew = person.type === 'crew';
                    const initials = person.name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')
                      .slice(0, 2);

                    return (
                      <button
                        type="button"
                        key={`${person.type}-${person.name}-${idx}`}
                        onClick={() => setSelectedPerson(person)}
                        className={`p-4 sm:p-5 rounded-2xl liquid-glass border border-white/10 flex flex-col items-center text-center space-y-3 group transition-all duration-300 relative overflow-hidden shadow-lg cursor-pointer hover:bg-white/[0.04] ${
                          isCrew
                            ? 'hover:border-[#6366F1]/50 hover:shadow-[0_8px_30px_rgba(99,102,241,0.25)]'
                            : 'hover:border-cyan-400/50 hover:shadow-[0_8px_30px_rgba(34,211,238,0.25)]'
                        }`}
                      >
                        <div className={`relative w-20 h-20 sm:w-24 sm:h-24 rounded-full p-1 transition-all duration-300 group-hover:scale-105 ${
                          isCrew
                            ? 'bg-gradient-to-tr from-[#6366F1] via-[#A855F7] to-[#39FF88] shadow-[0_0_20px_rgba(99,102,241,0.35)]'
                            : 'bg-gradient-to-tr from-cyan-500/40 via-white/20 to-purple-500/40 shadow-md group-hover:shadow-[0_0_20px_rgba(34,211,238,0.4)] group-hover:from-cyan-400 group-hover:to-[#6366F1]'
                        }`}>
                          <div className="w-full h-full rounded-full overflow-hidden bg-black/60 flex items-center justify-center">
                            {person.image ? (
                              <img
                                src={person.image}
                                alt={person.name}
                                referrerPolicy="no-referrer"
                                className="w-full h-full object-cover object-top"
                                onError={(e) => {
                                  e.currentTarget.style.display = 'none';
                                  if (e.currentTarget.nextElementSibling) {
                                    e.currentTarget.nextElementSibling.style.display = 'flex';
                                  }
                                }}
                              />
                            ) : null}
                            <div className={`w-full h-full rounded-full items-center justify-center text-white font-black ${
                              isCrew ? 'bg-[#6366F1]/20 text-xl' : 'bg-white/5 text-lg'
                            } ${person.image ? 'hidden' : 'flex'}`}>
                              {isCrew && !initials ? <Clapperboard className="w-8 h-8 text-[#6366F1]" /> : <span>{initials}</span>}
                            </div>
                          </div>
                          <div className={`absolute -bottom-1 -right-1 p-1.5 rounded-full shadow-md border-2 border-black/60 ${
                            isCrew ? 'bg-[#6366F1] text-white' : 'bg-cyan-500 text-black font-black'
                          }`}>
                            {isCrew ? <Clapperboard className="w-3.5 h-3.5" /> : <Users className="w-3.5 h-3.5 text-black" />}
                          </div>
                        </div>

                        <div className="space-y-1.5 w-full">
                          <h4 className={`text-sm sm:text-base font-bold text-white transition-colors truncate px-1 ${
                            isCrew ? 'group-hover:text-[#6366F1]' : 'group-hover:text-cyan-400'
                          }`}>
                            {person.name}
                          </h4>

                          <div>
                            <span className={`inline-block px-2.5 py-0.5 rounded-full font-mono text-[10px] font-bold uppercase tracking-wider truncate max-w-full ${
                              isCrew
                                ? 'bg-[#39FF88]/10 text-[#39FF88] border border-[#39FF88]/25'
                                : 'bg-cyan-400/10 text-cyan-400 border border-cyan-400/25'
                            }`}>
                              {person.role}
                            </span>
                          </div>

                          {person.character ? (
                            <p className="text-xs font-semibold text-white/80 truncate px-1">
                              as <span className="text-cyan-300">{person.character}</span>
                            </p>
                          ) : person.details ? (
                            <p className="text-xs font-medium text-white/70 truncate px-1">{person.details}</p>
                          ) : null}

                          <p className="text-[10px] font-mono uppercase tracking-wider text-white/45 truncate">
                            {person.department}
                          </p>

                          {person.bio && (
                            <p className="text-[11px] text-white/55 line-clamp-2 leading-relaxed pt-1 border-t border-white/5">
                              {person.bio}
                            </p>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          );
        })()}
      </section>

      {/* 3. ORIGINAL SOUNDTRACK & SONGS SECTION */}
      {movieSongs.length > 0 && (
        <section className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 mt-14">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#A855F7]/15 text-[#A855F7] border border-[#A855F7]/30 text-xs font-mono font-bold tracking-wider uppercase mb-1">
                <Disc className="w-3.5 h-3.5 animate-spin" />
                <span>Original Motion Picture Soundtrack</span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2.5">
                <Music className="w-6 h-6 text-[#A855F7]" />
                <span>Songs of {movie.title}</span>
                <span className="text-xs px-2.5 py-1 rounded-full bg-[#A855F7]/20 text-[#A855F7] border border-[#A855F7]/30 font-bold uppercase tracking-wider">
                  {movieSongs.length} Tracks
                </span>
              </h3>
              <p className="text-xs sm:text-sm text-white/50">
                Original soundtrack • Stream full audio tracks directly in VIBE Music
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => playTrack(movieSongs[0], movieSongs)}
                className="px-5 py-2.5 rounded-xl bg-[#A855F7] hover:bg-[#b86df9] text-white font-extrabold text-xs sm:text-sm flex items-center gap-2 shadow-[0_0_20px_rgba(168,85,247,0.35)] transition-all active:scale-95 cursor-pointer"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>Play All Songs</span>
              </button>

              <Link
                to={`/music?search=${encodeURIComponent(movie.title)}`}
                className="px-4 py-2.5 rounded-xl liquid-glass border border-white/15 hover:bg-white/10 text-white/90 hover:text-white font-bold text-xs sm:text-sm flex items-center gap-1.5 transition-all active:scale-95"
              >
                <span>View in Music Hub</span>
                <span>&rarr;</span>
              </Link>
            </div>
          </div>

          {/* Interactive Tracklist & Audio Rows */}
          <div className="rounded-2xl liquid-glass border border-white/10 overflow-hidden divide-y divide-white/[0.06]">
            {movieSongs.map((song, idx) => {
              const isCurrent = currentTrack && currentTrack._id === song._id;
              const isThisPlaying = isCurrent && isPlaying;
              const isSongSaved = isSaved('song', song._id);

              return (
                <div
                  key={song._id || idx}
                  className={`flex items-center justify-between p-3.5 sm:p-4 transition-all group ${
                    isCurrent ? 'bg-[#A855F7]/15' : 'hover:bg-white/[0.04]'
                  }`}
                >
                  {/* Left: Track Index / Play Trigger & Thumbnail Info */}
                  <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
                    {/* Track Number / Play-Pause Button */}
                    <button
                      onClick={() => {
                        if (isCurrent) {
                          togglePlay();
                        } else {
                          playTrack(song, movieSongs);
                        }
                      }}
                      className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center flex-shrink-0 transition-all cursor-pointer ${
                        isThisPlaying
                          ? 'bg-[#A855F7] text-white shadow-[0_0_15px_rgba(168,85,247,0.5)]'
                          : isCurrent
                          ? 'bg-[#A855F7]/30 text-white'
                          : 'bg-white/5 text-white/60 group-hover:bg-[#A855F7] group-hover:text-white'
                      }`}
                      title={isThisPlaying ? 'Pause Track' : 'Play Track'}
                    >
                      {isThisPlaying ? (
                        <div className="flex items-end gap-0.5 h-3.5">
                          <span className="w-1 bg-white animate-bounce h-3 rounded-full" />
                          <span className="w-1 bg-white animate-bounce h-2 rounded-full [animation-delay:0.15s]" />
                          <span className="w-1 bg-white animate-bounce h-3.5 rounded-full [animation-delay:0.3s]" />
                        </div>
                      ) : (
                        <Play className="w-4 h-4 ml-0.5 fill-current" />
                      )}
                    </button>

                    {/* Song Cover Thumbnail */}
                    <div className="relative w-11 h-11 sm:w-12 sm:h-12 rounded-xl overflow-hidden flex-shrink-0 border border-white/10">
                      <img
                        src={song.coverUrl}
                        alt={song.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>

                    {/* Title & Artist */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <h4
                          onClick={() => {
                            if (isCurrent) togglePlay();
                            else playTrack(song, movieSongs);
                          }}
                          className={`text-sm sm:text-base font-bold truncate cursor-pointer transition-colors ${
                            isCurrent ? 'text-[#A855F7]' : 'text-white group-hover:text-[#A855F7]'
                          }`}
                        >
                          {song.title}
                        </h4>
                        {song.featured && (
                          <span className="hidden sm:inline px-2 py-0.5 rounded-full text-[9px] font-mono font-bold bg-[#A855F7]/20 text-[#A855F7] border border-[#A855F7]/30">
                            HIT
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-white/50 truncate mt-0.5">
                        {song.artist}
                      </p>
                    </div>
                  </div>

                  {/* Middle / Right: Genre, Duration & Actions */}
                  <div className="flex items-center gap-3 sm:gap-6 flex-shrink-0">
                    <span className="hidden md:inline px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-white/5 text-white/60 border border-white/10">
                      {song.genre || 'Soundtrack'}
                    </span>

                    <span className="text-xs sm:text-sm font-mono text-white/50">
                      {song.duration || '3:30'}
                    </span>

                    <button
                      onClick={() => toggleSave('song', song)}
                      className={`p-2 rounded-xl transition-all cursor-pointer ${
                        isSongSaved
                          ? 'text-[#A855F7] bg-[#A855F7]/15'
                          : 'text-white/60 hover:text-white hover:bg-white/10'
                      }`}
                      title={isSongSaved ? 'Saved in Library' : 'Add to Library'}
                    >
                      <Bookmark className={`w-4 h-4 ${isSongSaved ? 'fill-current' : ''}`} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 4. SCREENSHOTS & MOVIE STILLS GALLERY */}
      {screenshots.length > 0 && (
        <section className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 mt-14">
          <div className="flex items-center justify-between mb-6">
            <div className="space-y-1">
              <h3 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2.5">
                <Camera className="w-6 h-6 text-[#FFC900]" />
                <span>Movie Stills & Highlights</span>
              </h3>
              <p className="text-xs sm:text-sm text-white/50">
                Official screenshots, cinematography frames, and preview stills
              </p>
            </div>
            <div className="flex items-center gap-3">
              {isAdmin && (
                <Link
                  to={`/admin/movies?edit=${movie._id}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 hover:bg-[#D9A441]/20 text-white/70 hover:text-[#D9A441] border border-white/15 hover:border-[#D9A441]/30 text-xs font-semibold transition-all shadow-sm"
                  title="Add or edit movie stills in Admin"
                >
                  <Settings className="w-3.5 h-3.5" />
                  <span>Manage Stills</span>
                </Link>
              )}
              <span className="text-xs font-mono font-bold text-white/60">
                {screenshots.length} IMAGES
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {screenshots.map((shot, idx) => (
              <div
                key={idx}
                onClick={() => setLightboxIndex(idx)}
                className="group relative aspect-video rounded-2xl overflow-hidden liquid-glass border border-white/10 hover:border-amber-400/50 cursor-pointer shadow-lg transition-all duration-300 hover:-translate-y-1"
              >
                <img
                  src={shot}
                  alt={`${movie.title} still ${idx + 1}`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  onError={(e) => {
                    e.currentTarget.src = movie.backdropUrl || movie.posterUrl || 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=700&q=80';
                  }}
                />
                <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-black/70 backdrop-blur-md text-[10px] font-mono text-white/80">
                  Still #{idx + 1}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 4. TECHNICAL SPECIFICATIONS & STREAMING METRICS */}
      <section className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 mt-14">
        <div className="space-y-1 mb-6">
          <h3 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2.5">
            <Film className="w-6 h-6 text-emerald-400" />
            <span>Technical Specifications</span>
          </h3>
          <p className="text-xs sm:text-sm text-white/50">
            Certified playback parameters, audio mix, and broadcast specifications
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl liquid-glass border border-white/10 space-y-2">
            <span className="text-xs font-mono font-bold text-white/60 uppercase tracking-wider flex items-center gap-1.5">
              <Tv className="w-4 h-4 text-emerald-400" />
              <span>Video Resolution</span>
            </span>
            <p className="text-lg font-black text-white">
              {movie.technicalSpecs?.videoResolution || '1080p Full HD / 4K UHD'}
            </p>
            <p className="text-xs text-white/50">
              {movie.technicalSpecs?.videoDetails || 'HEVC 10-bit color, 2.39:1 Anamorphic Cinema Scope'}
            </p>
          </div>

          <div className="p-5 rounded-2xl liquid-glass border border-white/10 space-y-2">
            <span className="text-xs font-mono font-bold text-white/60 uppercase tracking-wider flex items-center gap-1.5">
              <Volume2 className="w-4 h-4 text-cyan-400" />
              <span>Audio Format</span>
            </span>
            <p className="text-lg font-black text-white">
              {movie.technicalSpecs?.audioFormat || 'Dolby Digital 5.1'}
            </p>
            <p className="text-xs text-white/50">
              {movie.technicalSpecs?.audioDetails || '192 Kbps Multi-channel Surround Sound'}
            </p>
          </div>

          <div className="p-5 rounded-2xl liquid-glass border border-white/10 space-y-2">
            <span className="text-xs font-mono font-bold text-white/60 uppercase tracking-wider flex items-center gap-1.5">
              <Languages className="w-4 h-4 text-amber-400" />
              <span>Spoken Languages</span>
            </span>
            <p className="text-lg font-black text-white">
              {movie.technicalSpecs?.spokenLanguages || 'Tamil (Original)'}
            </p>
            <p className="text-xs text-white/50">
              {movie.technicalSpecs?.subtitleDetails || 'English Subtitles [CC] • Telugu Dubbed'}
            </p>
          </div>

          <div className="p-5 rounded-2xl liquid-glass border border-white/10 space-y-2">
            <span className="text-xs font-mono font-bold text-white/60 uppercase tracking-wider flex items-center gap-1.5">
              <Film className="w-4 h-4 text-purple-400" />
              <span>Production Banner</span>
            </span>
            <p className="text-lg font-black text-white">{movie.studio || 'Warner Bros. Pictures'}</p>
            <p className="text-xs text-white/50">
              {movie.technicalSpecs?.productionBannerNote || 'Official Studio Theatrical Release'}
            </p>
          </div>
        </div>
      </section>

      {/* 5. RECOMMENDED & SIMILAR MOVIES (Always Populated) */}
      {similar.length > 0 && (
        <section className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 mt-16">
          <div className="flex items-center justify-between mb-6">
            <div className="space-y-1">
              <h3 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2.5">
                <Sparkles className="w-6 h-6 text-[#FFC900]" />
                <span>Recommended Movies</span>
                <span className="text-xs px-2.5 py-1 rounded-full bg-[#6366F1]/10 text-[#6366F1] border border-[#6366F1]/25 font-bold uppercase tracking-wider">
                  More Like This
                </span>
              </h3>
              <p className="text-xs sm:text-sm text-white/50">
                Spectators who loved {movie.title} also enjoyed these titles
              </p>
            </div>
            <Link
              to="/movies"
              className="text-xs sm:text-sm font-bold text-[#6366F1] hover:underline flex items-center gap-1"
            >
              <span>Explore All</span>
              <span>&rarr;</span>
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {similar.map((m) => (
              <MovieCard key={m._id} movie={m} className="w-full" />
            ))}
          </div>
        </section>
      )}

      {/* 6. LIGHTBOX MODAL FOR MOVIE STILLS */}
      {lightboxIndex !== null && (
        <div
          onClick={() => setLightboxIndex(null)}
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex items-center justify-center p-4 sm:p-8 animate-fade-in"
        >
          <button
            onClick={() => setLightboxIndex(null)}
            className="absolute top-6 right-6 p-3 rounded-full liquid-glass hover:bg-white/20 text-white transition-all z-10 cursor-pointer"
            title="Close Lightbox (Esc)"
          >
            <X className="w-6 h-6" />
          </button>

          {screenshots.length > 1 && (
            <>
              <button
                onClick={handlePrevScreenshot}
                className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 p-3 rounded-full liquid-glass hover:bg-white/20 text-white transition-all z-10 cursor-pointer"
                title="Previous Image"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                onClick={handleNextScreenshot}
                className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 p-3 rounded-full liquid-glass hover:bg-white/20 text-white transition-all z-10 cursor-pointer"
                title="Next Image"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}

          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-6xl max-h-[85vh] rounded-2xl overflow-hidden liquid-glass border border-white/20 shadow-2xl"
          >
            <img
              src={screenshots[lightboxIndex]}
              alt={`${movie.title} still ${lightboxIndex + 1}`}
              referrerPolicy="no-referrer"
              className="max-w-full max-h-[80vh] object-contain"
              onError={(e) => {
                e.currentTarget.src = movie.backdropUrl || movie.posterUrl || 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=700&q=80';
              }}
            />
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full liquid-glass text-xs font-mono text-white/80 border border-white/20">
              {lightboxIndex + 1} / {screenshots.length}
            </div>
          </div>
        </div>
      )}

      {/* 6B. CAST & CREW PERSON DETAILS MODAL */}
      {selectedPerson && (
        <div
          onClick={() => setSelectedPerson(null)}
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-3xl liquid-glass border border-white/15 bg-[#0a0d16]/95 p-6 sm:p-8 shadow-2xl relative space-y-5"
          >
            <button
              type="button"
              onClick={() => setSelectedPerson(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
              title="Close"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
              <div className={`w-24 h-24 sm:w-28 sm:h-28 rounded-full p-1 flex-shrink-0 ${
                selectedPerson.type === 'crew'
                  ? 'bg-gradient-to-tr from-[#6366F1] via-[#A855F7] to-[#39FF88]'
                  : 'bg-gradient-to-tr from-cyan-400 via-white/30 to-[#6366F1]'
              }`}>
                <div className="w-full h-full rounded-full overflow-hidden bg-black/70 flex items-center justify-center">
                  {selectedPerson.image ? (
                    <img
                      src={selectedPerson.image}
                      alt={selectedPerson.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <Users className="w-10 h-10 text-white/60" />
                  )}
                </div>
              </div>

              <div className="space-y-2 text-center sm:text-left flex-1">
                <h3 className="text-xl sm:text-2xl font-black text-white">{selectedPerson.name}</h3>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <span className={`px-2.5 py-0.5 rounded-full font-mono text-[11px] font-bold uppercase tracking-wider ${
                    selectedPerson.type === 'crew'
                      ? 'bg-[#39FF88]/15 text-[#39FF88] border border-[#39FF88]/30'
                      : 'bg-cyan-400/15 text-cyan-300 border border-cyan-400/30'
                  }`}>
                    {selectedPerson.role}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-white/75 font-mono text-[11px] uppercase tracking-wider">
                    {selectedPerson.department}
                  </span>
                </div>

                {selectedPerson.character && (
                  <p className="text-sm text-white/85 font-semibold">
                    Character: <span className="text-cyan-300">{selectedPerson.character}</span>
                  </p>
                )}
                {selectedPerson.details && (
                  <p className="text-sm text-white/80 font-medium">
                    Credits: <span className="text-white">{selectedPerson.details}</span>
                  </p>
                )}
                <p className="text-xs text-white/50">
                  Featured in <span className="text-white/80 font-semibold">{movie.title}</span> ({movie.releaseYear})
                </p>
              </div>
            </div>

            {selectedPerson.bio ? (
              <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/10 space-y-1.5">
                <h4 className="text-xs font-mono uppercase tracking-wider text-white/50">Biography & Known For</h4>
                <p className="text-sm text-white/80 leading-relaxed">{selectedPerson.bio}</p>
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 text-xs text-white/50">
                No additional biography notes added yet. Admins can add character details and bio notes in the Movie Manager.
              </div>
            )}
          </div>
        </div>
      )}

      {/* 7. CINEMATIC VIDEO PLAYER MODAL */}
      <MediaPlayer
        isOpen={!!activeMedia}
        onClose={() => setActiveMedia(null)}
        title={activeMedia?.title}
        subtitle={activeMedia?.subtitle}
        videoUrl={activeMedia?.videoUrl}
        downloadUrl={activeMedia?.downloadUrl}
        itemType="movie"
        itemId={movie._id}
      />
    </div>
  );
};

export default MovieDetailsPage;
