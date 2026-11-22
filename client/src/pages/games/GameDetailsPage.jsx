import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Gamepad2,
  Bookmark,
  Star,
  Cpu,
  HardDrive,
  Monitor,
  ArrowLeft,
  Film,
  Download,
  Rocket,
  Play,
  Pause,
  Volume2,
  VolumeX,
  X,
  ChevronLeft,
  ChevronRight,
  Calendar,
  Building2,
  Tag,
  CheckCircle2,
  Share2,
  Gauge,
  Sparkles,
  Zap,
  Layers
} from 'lucide-react';
import API from '../../services/api';
import { useLibrary } from '../../context/LibraryContext';
import GameCard from '../../components/cards/GameCard';
import PlayableGameModal from '../../components/games/PlayableGameModal';
import CanIRunItModal from '../../components/games/CanIRunItModal';
import SafeImage from '../../components/common/SafeImage';

const GameDetailsPage = () => {
  const { id } = useParams();
  const { isSaved, toggleSave } = useLibrary();

  const [game, setGame] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isGameModalOpen, setIsGameModalOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(null);

  // Background trailer ambient controls (User Request 4)
  const [isBgTrailerEnabled, setIsBgTrailerEnabled] = useState(true);
  const [isBgMuted, setIsBgMuted] = useState(true);
  const trailerIframeRef = useRef(null);
  const directVideoRef = useRef(null);

  // Helper to dispatch commands specifically to the trailer iframe
  const sendYouTubeCommand = (func, args = []) => {
    try {
      if (trailerIframeRef.current?.contentWindow) {
        trailerIframeRef.current.contentWindow.postMessage(
          JSON.stringify({ event: 'command', func, args }),
          '*'
        );
      }
    } catch (e) {}
  };

  // Sync background trailer playback controls with YouTube postMessage
  useEffect(() => {
    if (!hasTrailer) return;
    if (isBgTrailerEnabled) {
      sendYouTubeCommand('playVideo', []);
      if (directVideoRef.current) directVideoRef.current.play().catch(() => {});
    } else {
      sendYouTubeCommand('pauseVideo', []);
      if (directVideoRef.current) directVideoRef.current.pause();
    }
  }, [isBgTrailerEnabled, hasTrailer]);

  // Sync background trailer mute/unmute
  useEffect(() => {
    if (!hasTrailer) return;
    if (isBgMuted) {
      sendYouTubeCommand('mute', []);
      if (directVideoRef.current) directVideoRef.current.muted = true;
    } else {
      sendYouTubeCommand('unMute', []);
      sendYouTubeCommand('setVolume', [100]);
      if (directVideoRef.current) {
        directVideoRef.current.muted = false;
        directVideoRef.current.volume = 1;
      }
    }
  }, [isBgMuted, hasTrailer]);

  // Actively command YouTube trailer to start playing once iframe is rendered
  useEffect(() => {
    if (hasTrailer && isBgTrailerEnabled) {
      const timer1 = setTimeout(() => {
        sendYouTubeCommand('playVideo', []);
        if (isBgMuted) sendYouTubeCommand('mute', []);
        else {
          sendYouTubeCommand('unMute', []);
          sendYouTubeCommand('setVolume', [100]);
        }
      }, 500);
      const timer2 = setTimeout(() => {
        sendYouTubeCommand('playVideo', []);
      }, 1500);
      return () => {
        clearTimeout(timer1);
        clearTimeout(timer2);
      };
    }
  }, [hasTrailer, isBgTrailerEnabled, ytTrailerId]);

  // System Specs Tabs & Can I Run It Modal (User Request 6)
  const [specsTab, setSpecsTab] = useState('minimum'); // 'minimum' | 'recommended'
  const [isBenchmarkOpen, setIsBenchmarkOpen] = useState(false);

  useEffect(() => {
    const fetchGame = async () => {
      try {
        setLoading(true);
        const res = await API.get(`/games/${id}`);
        if (res.data.success) {
          setGame(res.data.data);
          setSimilar(res.data.similar || []);
        }
      } catch (err) {
        console.error('[Game Details Error]', err);
      } finally {
        setLoading(false);
      }
    };
    fetchGame();
    window.scrollTo(0, 0);
  }, [id]);

  // Extract YouTube ID
  const getTrailerVideoId = (url) => {
    if (!url) return null;
    const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/);
    return match ? match[1] : null;
  };

  const ytTrailerId = useMemo(() => (game ? getTrailerVideoId(game.trailerUrl) : null), [game]);
  const isDirectVideo = useMemo(
    () => game?.trailerUrl && /\.(mp4|webm|ogg|m3u8)(\?|$)/i.test(game.trailerUrl),
    [game]
  );
  const hasTrailer = Boolean(ytTrailerId || isDirectVideo);

  // Screenshots collection with fallback
  const screenshots = useMemo(() => {
    if (game?.screenshots && game.screenshots.length > 0) {
      return game.screenshots;
    }
    return [game?.banner, game?.thumbnail].filter(Boolean);
  }, [game]);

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

  // Official Steam link resolver
  const steamUrl = useMemo(() => {
    if (!game) return null;
    if (game.steamUrl && game.steamUrl.trim()) return game.steamUrl.trim();
    if (game.downloadUrl && (game.downloadUrl.includes('steampowered.com') || game.downloadUrl.includes('steam://'))) {
      return game.downloadUrl.trim();
    }
    if (game.launchUrl && (game.launchUrl.includes('steampowered.com') || game.launchUrl.includes('steam://'))) {
      return game.launchUrl.trim();
    }
    return null;
  }, [game]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#07090e]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-[#22D3EE] border-t-transparent rounded-full animate-spin" />
          <p className="text-xs text-white/50 tracking-wider uppercase font-semibold">
            Loading Game Experience...
          </p>
        </div>
      </div>
    );
  }

  if (!game) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-center px-4 bg-[#07090e]">
        <Gamepad2 className="w-16 h-16 text-white/30 mb-4" />
        <h2 className="text-2xl font-black text-white mb-2">Game Not Found</h2>
        <p className="text-sm text-white/50 mb-6">
          The requested title could not be located in the VIBE gaming catalog.
        </p>
        <Link
          to="/games"
          className="px-6 py-2.5 rounded-xl bg-[#22D3EE] text-black font-bold text-sm hover:bg-[#38bdf8] transition-colors"
        >
          Return to Games
        </Link>
      </div>
    );
  }

  const saved = isSaved('game', game._id);

  // Recommended specs fallback if not set yet
  const effectiveRecommended = game.recommendedRequirements?.processor ? game.recommendedRequirements : {
    os: game.systemRequirements?.os || 'Windows 11 (64-bit)',
    processor: game.systemRequirements?.processor
      ? `${game.systemRequirements.processor} or AMD Ryzen 7 5800X / Intel Core i7-10700K`
      : 'Intel Core i7-10700K / AMD Ryzen 7 5800X',
    memory: '16 GB RAM',
    graphics: 'NVIDIA GeForce RTX 3070 (8 GB) / AMD Radeon RX 6800 XT',
    storage: game.systemRequirements?.storage ? `${game.systemRequirements.storage} (SSD)` : '85 GB SSD space'
  };

  return (
    <div className="min-h-screen text-slate-100 pb-32 relative w-full bg-[#07090e]">
      {/* ========================================================
          BACKGROUND AMBIENT TRAILER / BACKDROP (User Request 4)
         ======================================================== */}
      <div className="fixed inset-0 pointer-events-none select-none overflow-hidden z-0 bg-[#07090e]">
        {hasTrailer && isBgTrailerEnabled ? (
          ytTrailerId ? (
            <div className="absolute inset-0 w-full h-full overflow-hidden">
              <iframe
                ref={trailerIframeRef}
                src={`https://www.youtube.com/embed/${ytTrailerId}?autoplay=1&mute=${isBgMuted ? 1 : 0}&controls=0&playsinline=1&rel=0&showinfo=0&modestbranding=1&enablejsapi=1&loop=1&playlist=${ytTrailerId}&origin=${typeof window !== 'undefined' ? encodeURIComponent(window.location.origin) : ''}&iv_load_policy=3&disablekb=1`}
                title={`${game.title} Background Trailer`}
                className="w-[140%] h-[140%] -translate-x-[20%] -translate-y-[20%] object-cover opacity-85 pointer-events-none transition-opacity duration-700"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                tabIndex="-1"
              />
            </div>
          ) : isDirectVideo ? (
            <div className="absolute inset-0 w-full h-full overflow-hidden">
              <video
                ref={directVideoRef}
                src={game.trailerUrl}
                autoPlay
                loop
                muted={isBgMuted}
                playsInline
                className="w-full h-full object-cover opacity-85"
              />
            </div>
          ) : (
            <img
              src={game.banner || game.thumbnail}
              alt=""
              aria-hidden="true"
              className="w-full h-full object-cover blur-2xl scale-110 opacity-50"
            />
          )
        ) : (
          <img
            src={game.banner || game.thumbnail}
            alt=""
            aria-hidden="true"
            className="w-full h-full object-cover blur-2xl scale-110 opacity-50"
          />
        )}

        {/* Cinematic Ambient Overlays: Vivid and clear in background while cards and text remain 100% legible */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#07090e] via-[#07090e]/30 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#07090e]/80 via-[#07090e]/35 to-transparent" />
      </div>

      <div className="relative z-10 w-full px-4 sm:px-8 lg:px-12 xl:px-16 2xl:px-20 pt-6 sm:pt-8">
        {/* Top Header & Breadcrumbs */}
        <div className="mb-6 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-white/60">
            <div className="flex items-center gap-2 flex-wrap">
              <Link
                to="/games"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg liquid-glass text-white/80 hover:text-white hover:bg-white/10 transition-all font-medium"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>All Games</span>
              </Link>
              <span>/</span>
              <span className="text-[#22D3EE] font-medium">{game.genre}</span>
              <span>/</span>
              <span className="text-white/80 truncate max-w-[200px] sm:max-w-md">{game.title}</span>
            </div>

            <div className="flex items-center gap-2.5">
              {/* Background Trailer Ambient Controls (User Request 4) */}
              {hasTrailer && (
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full liquid-glass border border-[#22D3EE]/30 text-xs text-white shadow-[0_0_15px_rgba(34,211,238,0.2)]">
                  <div className="flex items-center gap-1.5 font-bold text-[#22D3EE]">
                    <span className="relative flex h-2 w-2">
                      {isBgTrailerEnabled && (
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#22D3EE] opacity-75" />
                      )}
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-[#22D3EE]" />
                    </span>
                    <span>Trailer BG</span>
                  </div>

                  <div className="h-3 w-px bg-white/20" />

                  <button
                    type="button"
                    onClick={() => setIsBgTrailerEnabled(!isBgTrailerEnabled)}
                    className="p-1 rounded hover:bg-white/10 hover:text-[#22D3EE] transition-colors cursor-pointer flex items-center gap-1 text-[11px]"
                    title={isBgTrailerEnabled ? "Pause Background Trailer" : "Play Background Trailer"}
                  >
                    {isBgTrailerEnabled ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{isBgTrailerEnabled ? 'Playing' : 'Paused'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsBgMuted(!isBgMuted)}
                    className={`p-1 rounded hover:bg-white/10 transition-colors cursor-pointer flex items-center gap-1 text-[11px] ${
                      !isBgMuted ? 'text-[#39FF88] font-bold' : 'text-white/60 hover:text-white'
                    }`}
                    title={isBgMuted ? "Unmute Background Trailer Audio" : "Mute Background Trailer Audio"}
                  >
                    {isBgMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                    <span>{isBgMuted ? 'Muted' : 'Sound ON'}</span>
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={() => {
                  if (navigator.share) {
                    navigator.share({ title: game.title, url: window.location.href });
                  } else {
                    navigator.clipboard.writeText(window.location.href);
                    alert('Game link copied to clipboard!');
                  }
                }}
                className="p-2 rounded-lg liquid-glass hover:bg-white/15 text-white/70 hover:text-white transition-all cursor-pointer"
                title="Share Game"
              >
                <Share2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
              {game.title}
            </h1>
            <div className="flex items-center gap-2 self-start sm:self-auto">
              <div className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-400/10 border border-amber-400/25 text-amber-400 font-bold text-sm">
                <Star className="w-4 h-4 fill-amber-400" />
                <span>{game.rating} / 10</span>
              </div>
              <span className="px-3 py-1.5 rounded-xl bg-white/10 border border-white/10 text-white/80 font-bold text-xs uppercase tracking-wider">
                {game.genre}
              </span>
            </div>
          </div>
        </div>

        {/* ========================================================
            MAIN SHOWCASE STAGE (CLEAN 2-COLUMN HUB WITHOUT 16:9 VIDEO BOX)
           ======================================================== */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* ========================================================
              LEFT COLUMN: SEPARATE COVER & SPECS (User Request 3)
             ======================================================== */}
          <div className="lg:col-span-4 xl:col-span-3.5 space-y-5">
            {/* 1. SEPARATE DEDICATED COVER SHOWCASE CARD */}
            <div className="liquid-glass-elevated rounded-2xl p-5 border border-white/15 shadow-2xl bg-[#0e121a]/80 backdrop-blur-xl space-y-4">
              <div className="relative w-full max-w-[260px] aspect-[2/3] mx-auto rounded-2xl overflow-hidden bg-black/80 border border-white/20 shadow-2xl group">
                <img
                  src={game.thumbnail}
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 w-full h-full object-cover blur-2xl opacity-40 scale-110 pointer-events-none"
                />
                <SafeImage
                  src={game.thumbnail}
                  alt={game.title}
                  type="game"
                  fit="contain"
                  className="relative z-10 w-full h-full object-contain p-1 transition-transform duration-500 group-hover:scale-105"
                />
              </div>

              {/* Cover Badges & Quick Stats */}
              <div className="flex items-center justify-between text-xs pt-1">
                <span className="px-2.5 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-[#22D3EE]/20 text-[#22D3EE] border border-[#22D3EE]/40">
                  {game.genre}
                </span>
                <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-400/10 text-amber-400 border border-amber-400/30 flex items-center gap-1">
                  <Star className="w-3 h-3 fill-amber-400" />
                  <span>{game.rating} Rating</span>
                </span>
              </div>
            </div>

            {/* 2. SEPARATE GAME SPECS & METADATA CARD */}
            <div className="liquid-glass-elevated rounded-2xl p-5 border border-white/15 shadow-2xl bg-[#0e121a]/80 backdrop-blur-xl space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-white/10 text-xs font-bold text-white/70">
                <span>Technical Details</span>
                <span className="text-[10px] text-white/40 font-mono">Specs</span>
              </div>
              <div className="space-y-2.5 text-xs text-white/75">
                <div className="flex items-center justify-between">
                  <span className="text-white/50 flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#22D3EE]" /> Release Date
                  </span>
                  <span className="font-semibold text-white">{game.releaseYear || '2024'}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-white/50 flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5 text-[#22D3EE]" /> Developer
                  </span>
                  <span className="font-semibold text-white truncate max-w-[160px]">{game.developer || 'Official Studio'}</span>
                </div>
                {game.publisher && (
                  <div className="flex items-center justify-between">
                    <span className="text-white/50 flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-[#22D3EE]" /> Publisher
                    </span>
                    <span className="font-semibold text-white truncate max-w-[160px]">{game.publisher}</span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-white/50 flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-[#22D3EE]" /> Platform
                  </span>
                  <span className="font-semibold text-white">{game.platform?.join(', ') || 'PC'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* ========================================================
              RIGHT COLUMN: SEPARATE ACTION CENTER + ABOUT + SPECS + GALLERY
             ======================================================== */}
          <div className="lg:col-span-8 xl:col-span-8.5 space-y-6">
            {/* 1. SEPARATE DEDICATED ACTION COMMAND CENTER CARD (User Request 3) */}
            <div className="liquid-glass-elevated rounded-2xl p-5 border border-white/15 shadow-2xl bg-[#0e121a]/80 backdrop-blur-xl space-y-3.5">
              <div className="flex items-center justify-between pb-2 border-b border-white/10 text-xs font-bold text-white/80">
                <span className="flex items-center gap-1.5">
                  <Gamepad2 className="w-4 h-4 text-[#22D3EE]" />
                  <span>Action Command Center</span>
                </span>
                <span className="text-[10px] text-[#22D3EE] font-mono">Instant Launch & Download</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                {/* 1. STEAM STORE BUTTON */}
                {steamUrl && (
                  <a
                    href={steamUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-3 px-4 rounded-xl bg-gradient-to-r from-[#171a21] via-[#1b2838] to-[#2a475e] hover:from-[#1b2838] hover:to-[#223b52] text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 border border-[#66c0f4]/50 hover:border-[#66c0f4] shadow-[0_0_20px_rgba(102,192,244,0.25)] transition-all active:scale-[0.98] group"
                    title={`Open ${game.title} on Steam`}
                  >
                    <svg className="w-4 h-4 fill-current text-[#66C0F4] group-hover:scale-110 transition-transform flex-shrink-0" viewBox="0 0 24 24">
                      <path d="M11.979 0C5.678 0 .511 4.86.022 11.037l6.432 2.658c.545-.371 1.203-.59 1.912-.59.063 0 .125.004.188.008l2.861-4.142V8.93c0-2.485 2.023-4.508 4.508-4.508 2.485 0 4.508 2.023 4.508 4.508s-2.023 4.508-4.508 4.508c-.021 0-.041 0-.062-.001l-4.085 2.872c0 .048.005.096.005.144 0 1.867-1.518 3.385-3.385 3.385-1.535 0-2.83-1.025-3.238-2.433L.43 15.38C1.83 20.378 6.486 24 11.979 24c6.627 0 12-5.373 12-12S18.606 0 11.979 0zm-3.597 18.053c0 .24-.047.47-.132.68l-2.062-.853c.15-.558.55-1.01 1.077-1.229.412.394.673.942.673 1.55l.444-.148zm7.541-9.123c-1.464 0-2.652-1.188-2.652-2.652s1.188-2.652 2.652-2.652 2.652 1.188 2.652 2.652-1.188 2.652-2.652 2.652zm-1.856 0c0-1.023.833-1.856 1.856-1.856s1.856.833 1.856 1.856-.833 1.856-1.856 1.856-1.856-.833-1.856-1.856z"/>
                    </svg>
                    <span>Steam Store</span>
                  </a>
                )}

                {/* 2. LAUNCH / PLAY BUTTON (If playable) */}
                {Boolean(game.launchUrl && !game.launchUrl.includes('steampowered.com') && !game.launchUrl.includes('steam://')) && (
                  <a
                    href={game.launchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-3 px-4 rounded-xl bg-[#22D3EE] hover:bg-[#38bdf8] text-black font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(34,211,238,0.35)] transition-all active:scale-[0.98]"
                  >
                    <Rocket className="w-4 h-4" />
                    <span>Launch Game</span>
                  </a>
                )}

                {/* 3. UTORRENT / DIRECT DOWNLOAD BUTTON */}
                {Boolean(game.downloadUrl && !game.downloadUrl.includes('steampowered.com') && !game.downloadUrl.includes('steam://')) && (
                  <a
                    href={game.downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-3 px-4 rounded-xl bg-[#39FF88]/15 hover:bg-[#39FF88]/25 text-[#39FF88] font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 border border-[#39FF88]/40 shadow-[0_0_20px_rgba(57,255,136,0.15)] transition-all active:scale-[0.98]"
                    title="Download Game via Torrent"
                  >
                    <Download className="w-4 h-4 text-[#39FF88]" />
                    <span>uTorrent File</span>
                  </a>
                )}

                {/* 4. SAVE TO LIBRARY BUTTON */}
                <button
                  type="button"
                  onClick={() => toggleSave('game', game)}
                  className={`py-3 px-4 rounded-xl font-bold text-xs sm:text-sm flex items-center justify-center gap-2 border transition-all active:scale-[0.98] cursor-pointer ${
                    saved
                      ? 'border-[#22D3EE] text-[#22D3EE] bg-[#22D3EE]/10 shadow-[0_0_15px_rgba(34,211,238,0.2)]'
                      : 'border-white/20 text-white hover:bg-white/10'
                  }`}
                >
                  <Bookmark className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
                  <span>{saved ? 'In My Library' : 'Save to Library'}</span>
                </button>
              </div>
            </div>

            {/* 2. ABOUT THE GAME */}
            <div className="liquid-glass rounded-2xl p-6 sm:p-7 border border-white/10 space-y-4 bg-[#0e121a]/60">
              <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2.5">
                <span>About The Game</span>
              </h2>
              <div className="text-sm sm:text-base text-white/80 leading-relaxed space-y-4">
                <p>{game.description}</p>
              </div>

              {/* Feature Highlights */}
              <div className="pt-4 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-white/75">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#39FF88]" />
                  <span>Full Controller & Keyboard Support</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#39FF88]" />
                  <span>Steam Achievements & Cloud Saves</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#39FF88]" />
                  <span>Single-player & Co-op Campaign</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#39FF88]" />
                  <span>Ultrawide 21:9 & 32:9 Display Ready</span>
                </div>
              </div>
            </div>

            {/* 3. SYSTEM REQUIREMENTS & CAN I RUN IT? BENCHMARK (User Request 6) */}
            <div className="liquid-glass rounded-2xl p-6 sm:p-7 border border-white/10 space-y-5 bg-[#0e121a]/60">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div>
                  <h3 className="text-xl font-black text-white flex items-center gap-2">
                    <Monitor className="w-5 h-5 text-[#22D3EE]" />
                    <span>System Requirements</span>
                  </h3>
                  <p className="text-xs text-white/50 mt-0.5">
                    PC specifications required to run this game.
                  </p>
                </div>

                {/* CAN I RUN IT? BENCHMARK BUTTON (User Request 6) */}
                <button
                  type="button"
                  onClick={() => setIsBenchmarkOpen(true)}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#22D3EE] via-[#38bdf8] to-[#22D3EE] hover:from-[#38bdf8] hover:to-[#0284c7] text-[#080F0A] font-black text-xs flex items-center gap-2 shadow-[0_0_20px_rgba(34,211,238,0.4)] transition-all active:scale-95 cursor-pointer flex-shrink-0"
                  title="Test whether your PC can run this game"
                >
                  <Gauge className="w-4 h-4" />
                  <span>Can I Run It?</span>
                </button>
              </div>

              {/* Minimum vs Recommended Selector Tabs */}
              <div className="flex items-center gap-2 p-1 rounded-xl bg-black/40 border border-white/10">
                <button
                  type="button"
                  onClick={() => setSpecsTab('minimum')}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    specsTab === 'minimum'
                      ? 'bg-white/15 text-white shadow-md'
                      : 'text-white/50 hover:text-white'
                  }`}
                >
                  Minimum Specs
                </button>
                <button
                  type="button"
                  onClick={() => setSpecsTab('recommended')}
                  className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    specsTab === 'recommended'
                      ? 'bg-[#22D3EE] text-black shadow-[0_0_15px_rgba(34,211,238,0.35)]'
                      : 'text-white/50 hover:text-[#22D3EE]'
                  }`}
                >
                  Recommended Specs ★
                </button>
              </div>

              {/* SPECIFICATIONS BREAKDOWN */}
              <div className="space-y-3.5 text-xs sm:text-sm text-white/80">
                {specsTab === 'minimum' ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/5 space-y-1">
                      <div className="flex items-center gap-1.5 text-white/50 font-bold text-xs">
                        <Monitor className="w-3.5 h-3.5 text-[#22D3EE]" />
                        <span>OPERATING SYSTEM (OS)</span>
                      </div>
                      <div className="font-medium text-white pl-5">
                        {game.systemRequirements?.os || 'Windows 10 / Windows 11 (64-bit)'}
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/5 space-y-1">
                      <div className="flex items-center gap-1.5 text-white/50 font-bold text-xs">
                        <Cpu className="w-3.5 h-3.5 text-[#22D3EE]" />
                        <span>PROCESSOR (CPU)</span>
                      </div>
                      <div className="font-medium text-white pl-5">
                        {game.systemRequirements?.processor || 'Intel Core i5-6600K / AMD Ryzen 5 1600'}
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/5 space-y-1">
                      <div className="flex items-center gap-1.5 text-white/50 font-bold text-xs">
                        <HardDrive className="w-3.5 h-3.5 text-[#22D3EE]" />
                        <span>MEMORY (RAM) & STORAGE</span>
                      </div>
                      <div className="font-medium text-white pl-5">
                        {game.systemRequirements?.memory || '8 GB RAM'} • {game.systemRequirements?.storage || '60 GB available space'}
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/5 space-y-1">
                      <div className="flex items-center gap-1.5 text-white/50 font-bold text-xs">
                        <Gamepad2 className="w-3.5 h-3.5 text-[#22D3EE]" />
                        <span>GRAPHICS (GPU)</span>
                      </div>
                      <div className="font-medium text-white pl-5">
                        {game.systemRequirements?.graphics || 'NVIDIA GeForce GTX 1060 (3GB) / AMD Radeon RX 580 (4GB)'}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="p-3.5 rounded-xl bg-[#22D3EE]/5 border border-[#22D3EE]/20 space-y-1">
                      <div className="flex items-center gap-1.5 text-[#22D3EE] font-bold text-xs">
                        <Monitor className="w-3.5 h-3.5" />
                        <span>RECOMMENDED OPERATING SYSTEM</span>
                      </div>
                      <div className="font-medium text-white pl-5">
                        {effectiveRecommended.os || 'Windows 11 (64-bit)'}
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#22D3EE]/5 border border-[#22D3EE]/20 space-y-1">
                      <div className="flex items-center gap-1.5 text-[#22D3EE] font-bold text-xs">
                        <Cpu className="w-3.5 h-3.5" />
                        <span>RECOMMENDED PROCESSOR (CPU)</span>
                      </div>
                      <div className="font-medium text-white pl-5">
                        {effectiveRecommended.processor || 'Intel Core i7-10700K / AMD Ryzen 7 5800X or better'}
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#22D3EE]/5 border border-[#22D3EE]/20 space-y-1">
                      <div className="flex items-center gap-1.5 text-[#22D3EE] font-bold text-xs">
                        <HardDrive className="w-3.5 h-3.5" />
                        <span>RECOMMENDED MEMORY (RAM) & STORAGE</span>
                      </div>
                      <div className="font-medium text-white pl-5">
                        {effectiveRecommended.memory || '16 GB RAM'} • {effectiveRecommended.storage || '85 GB SSD space required'}
                      </div>
                    </div>

                    <div className="p-3.5 rounded-xl bg-[#22D3EE]/5 border border-[#22D3EE]/20 space-y-1">
                      <div className="flex items-center gap-1.5 text-[#22D3EE] font-bold text-xs">
                        <Gamepad2 className="w-3.5 h-3.5" />
                        <span>RECOMMENDED GRAPHICS (GPU)</span>
                      </div>
                      <div className="font-medium text-white pl-5">
                        {effectiveRecommended.graphics || 'NVIDIA GeForce RTX 3070 (8 GB) / AMD Radeon RX 6800 XT'}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* 4. FULL SCREENSHOTS & MEDIA GALLERY */}
            <div className="liquid-glass rounded-2xl p-6 sm:p-7 border border-white/10 space-y-4 bg-[#0e121a]/60">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-black text-white flex items-center gap-2">
                  <Film className="w-5 h-5 text-[#22D3EE]" />
                  <span>Screenshots & Media Gallery</span>
                  <span className="text-xs px-2.5 py-0.5 rounded-full bg-white/10 text-white/60 font-mono">
                    {screenshots.length} photos
                  </span>
                </h3>
                <span className="text-xs text-white/40">Click any image to view fullscreen</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                {screenshots.map((shot, i) => (
                  <div
                    key={i}
                    onClick={() => setLightboxIndex(i)}
                    className="group relative rounded-xl overflow-hidden liquid-glass border border-white/10 shadow-lg aspect-video cursor-pointer hover:border-[#22D3EE]/60 transition-all hover:scale-[1.02]"
                  >
                    <img
                      src={shot}
                      alt={`${game.title} screenshot ${i + 1}`}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* ========================================================
            RECOMMENDED & SIMILAR GAMES
           ======================================================== */}
        {similar.length > 0 && (
          <section className="mt-16 pt-8 border-t border-white/10">
            <div className="flex items-center justify-between mb-6">
              <div className="space-y-1">
                <h3 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2.5">
                  <span>Similar & Recommended Games</span>
                  <span className="text-xs px-2.5 py-1 rounded-full bg-[#22D3EE]/10 text-[#22D3EE] border border-[#22D3EE]/25 font-bold uppercase tracking-wider">
                    {game.genre}
                  </span>
                </h3>
                <p className="text-xs sm:text-sm text-white/50">
                  More acclaimed titles you might enjoy based on {game.title}
                </p>
              </div>
              <Link
                to="/games"
                className="text-xs sm:text-sm font-bold text-[#22D3EE] hover:underline flex items-center gap-1"
              >
                <span>View All Games</span>
                <span>&rarr;</span>
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-7 gap-4">
              {similar.map((g) => (
                <GameCard
                  key={g._id}
                  game={g}
                  className="w-full"
                />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* ========================================================
          LIGHTBOX MODAL FOR SCREENSHOTS
         ======================================================== */}
      {lightboxIndex !== null && (
        <div
          onClick={() => setLightboxIndex(null)}
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex items-center justify-center p-4 sm:p-8 animate-fade-in"
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            className="absolute top-6 right-6 p-3 rounded-full liquid-glass hover:bg-white/20 text-white transition-all z-10 cursor-pointer"
            title="Close Lightbox (Esc)"
          >
            <X className="w-6 h-6" />
          </button>

          {screenshots.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex((prev) => (prev > 0 ? prev - 1 : screenshots.length - 1));
                }}
                className="absolute left-6 top-1/2 -translate-y-1/2 p-3 rounded-full liquid-glass hover:bg-white/20 text-white transition-all z-10 cursor-pointer"
                title="Previous Screenshot"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex((prev) => (prev < screenshots.length - 1 ? prev + 1 : 0));
                }}
                className="absolute right-6 top-1/2 -translate-y-1/2 p-3 rounded-full liquid-glass hover:bg-white/20 text-white transition-all z-10 cursor-pointer"
                title="Next Screenshot"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}

          <img
            src={screenshots[lightboxIndex]}
            alt="Fullscreen Screenshot"
            className="max-w-full max-h-[90vh] object-contain rounded-2xl shadow-2xl border border-white/20"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}

      {/* ========================================================
          PLAYABLE GAME ENGINE MODAL
         ======================================================== */}
      <PlayableGameModal
        isOpen={isGameModalOpen}
        onClose={() => setIsGameModalOpen(false)}
        game={game}
      />

      {/* ========================================================
          CAN I RUN IT? HARDWARE BENCHMARK MODAL (User Request 6)
         ======================================================== */}
      <CanIRunItModal
        isOpen={isBenchmarkOpen}
        onClose={() => setIsBenchmarkOpen(false)}
        game={game}
      />
    </div>
  );
};

export default GameDetailsPage;
