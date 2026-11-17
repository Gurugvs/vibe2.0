import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Gamepad2,
  Bookmark,
  Star,
  ExternalLink,
  Cpu,
  HardDrive,
  Monitor,
  ArrowLeft,
  Film,
  Download,
  Rocket,
  Play,
  Volume2,
  VolumeX,
  X,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Sparkles
} from 'lucide-react';
import API from '../../services/api';
import { useLibrary } from '../../context/LibraryContext';
import GameCard from '../../components/cards/GameCard';
import PlayableGameModal from '../../components/games/PlayableGameModal';
import MediaPlayer from '../../components/players/MediaPlayer';
import PageLoader from '../../components/common/PageLoader';
import SafeImage from '../../components/common/SafeImage';

const GameDetailsPage = () => {
  const { id } = useParams();
  const { isSaved, toggleSave } = useLibrary();

  const [game, setGame] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isGameModalOpen, setIsGameModalOpen] = useState(false);
  const [activeMedia, setActiveMedia] = useState(null);
  const [isMuted, setIsMuted] = useState(() => {
    return localStorage.getItem('vibe_autoplay_trailer_audio') === 'false';
  });
  const [showAudioButton] = useState(() => {
    return localStorage.getItem('vibe_show_trailer_sound_btn') === 'true';
  });
  const [lightboxIndex, setLightboxIndex] = useState(null);

  // Dispatch commands to YouTube background iframe
  const sendYouTubeCommand = (func, args = []) => {
    try {
      const iframes = document.querySelectorAll('iframe');
      iframes.forEach((f) => {
        f.contentWindow?.postMessage(
          JSON.stringify({ event: 'command', func, args }),
          '*'
        );
      });
    } catch (e) {}
  };

  const toggleSound = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    sendYouTubeCommand(nextMuted ? 'mute' : 'unMute', []);
  };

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

  // Extract YouTube ID for hero background loop
  const getTrailerVideoId = (url) => {
    if (!url) return null;
    const match = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/);
    return match ? match[1] : null;
  };

  const ytTrailerId = game ? getTrailerVideoId(game.trailerUrl) : null;
  const isDirectVideo = game?.trailerUrl && /\.(mp4|webm|ogg|m3u8)(\?|$)/i.test(game.trailerUrl);

  // Screenshots collection with fallback
  const screenshots = (game?.screenshots && game.screenshots.length > 0)
    ? game.screenshots
    : [
        game?.banner,
        game?.thumbnail
      ].filter(Boolean);

  // Official Steam link resolver
  const steamUrl = React.useMemo(() => {
    if (!game) return null;
    if (game.steamUrl && game.steamUrl.trim()) return game.steamUrl.trim();
    if (game.downloadUrl && (game.downloadUrl.includes('steampowered.com') || game.downloadUrl.includes('steam://'))) {
      return game.downloadUrl.trim();
    }
    if (game.launchUrl && (game.launchUrl.includes('steampowered.com') || game.launchUrl.includes('steam://'))) {
      return game.launchUrl.trim();
    }
    if (game.streamUrl && (game.streamUrl.includes('steampowered.com') || game.streamUrl.includes('steam://'))) {
      return game.streamUrl.trim();
    }
    if (game.title) {
      return `https://store.steampowered.com/search/?term=${encodeURIComponent(game.title)}`;
    }
    return 'https://store.steampowered.com';
  }, [game]);

  const handlePrevScreenshot = (e) => {
    e.stopPropagation();
    setLightboxIndex((prev) => (prev > 0 ? prev - 1 : screenshots.length - 1));
  };

  const handleNextScreenshot = (e) => {
    e.stopPropagation();
    setLightboxIndex((prev) => (prev < screenshots.length - 1 ? prev + 1 : 0));
  };

  // Keyboard navigation for lightbox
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
        <PageLoader text="INITIALIZING GAME MATRIX..." />
      </div>
    );
  }

  if (!game) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6">
        <h2 className="text-2xl font-bold text-white mb-2">Game Not Found</h2>
        <Link to="/games" className="text-sm font-semibold text-[#A31C1B] hover:underline">
          &larr; Back to Games
        </Link>
      </div>
    );
  }

  const saved = isSaved('game', game._id);

  return (
    <div className="min-h-screen pb-32">
      {/* BANNER HERO WITH BACKGROUND TRAILER */}
      <section className="relative w-full min-h-[76vh] flex items-end overflow-hidden">
        {/* Background Layer: Video Trailer / YouTube Loop / Static Image */}
        <div className="absolute inset-0 pointer-events-none select-none overflow-hidden bg-black">
          {ytTrailerId ? (
            <div className="absolute inset-0 w-full h-full overflow-hidden">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${ytTrailerId}?autoplay=1&mute=${isMuted ? 1 : 0}&controls=0&loop=1&playlist=${ytTrailerId}&playsinline=1&rel=0&showinfo=0&modestbranding=1&enablejsapi=1&iv_load_policy=3&disablekb=1`}
                title={`${game.title} Hero Trailer Background`}
                className="w-[140%] h-[140%] -translate-x-[15%] -translate-y-[15%] object-cover opacity-75 transition-opacity duration-1000"
                allow="autoplay; encrypted-media"
                tabIndex="-1"
              />
            </div>
          ) : isDirectVideo ? (
            <video
              src={game.trailerUrl}
              autoPlay
              loop
              muted={isMuted}
              playsInline
              className="w-full h-full object-cover opacity-75"
            />
          ) : (
            <img
              src={game.banner}
              alt={game.title}
              className="w-full h-full object-cover object-center"
            />
          )}

          {/* Cinematic Ambient Overlays */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0c] via-[#06110C]/85 to-black/40" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#06110C] via-[#06110C]/75 to-transparent" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-transparent via-transparent to-black/70" />
        </div>

        {/* Back Link */}
        <Link
          to="/games"
          className="absolute top-6 left-6 z-20 flex items-center gap-1.5 px-4 py-2 rounded-xl liquid-glass text-xs font-semibold text-white/80 hover:text-white transition-all active:scale-95"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>All Games</span>
        </Link>

        {/* Floating Sound Toggle Button (hidden by default; toggled via User Settings or sound toggle) */}
        {Boolean((ytTrailerId || isDirectVideo) && showAudioButton) && (
          <button
            onClick={toggleSound}
            className="absolute top-6 right-6 z-20 flex items-center gap-2 px-3.5 py-2 rounded-xl liquid-glass text-xs font-bold text-white hover:bg-white/15 transition-all border border-white/15 shadow-xl active:scale-95"
            title={isMuted ? 'Unmute Trailer Audio' : 'Mute Trailer Audio'}
          >
            {isMuted ? (
              <>
                <VolumeX className="w-4 h-4 text-white/70" />
                <span className="hidden sm:inline text-white/70">Unmute Trailer</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4 text-[#22D3EE] animate-pulse" />
                <span className="hidden sm:inline text-[#22D3EE] font-mono">Audio Active</span>
              </>
            )}
          </button>
        )}

        {/* Hero Content */}
        <div className="relative w-full px-4 sm:px-8 lg:px-12 xl:px-16 py-12 z-10">
          <div className="flex flex-col md:flex-row gap-8 items-start">
            <div className="w-48 sm:w-64 flex-shrink-0 rounded-2xl overflow-hidden liquid-glass-elevated border border-white/20 shadow-2xl relative bg-black/60 aspect-[2/3] group">
              {/* Ambient Blurred Backdrop for Full Cover Display */}
              <img
                src={game.thumbnail}
                alt=""
                aria-hidden="true"
                className="absolute inset-0 w-full h-full object-cover blur-xl opacity-40 scale-110 pointer-events-none"
              />
              <SafeImage
                src={game.thumbnail}
                alt={game.title}
                type="game"
                className="relative z-10 w-full h-full object-contain"
              />
            </div>

            <div className="flex-1 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#A31C1B] text-white">
                  {game.genre}
                </span>
                {game.isEmbedded && (
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#39FF88]/20 text-[#39FF88] border border-[#39FF88]/40">
                    Instant Playable in Browser
                  </span>
                )}
                {Boolean(ytTrailerId || isDirectVideo) && (
                  <span className="px-3 py-1 rounded-full text-[11px] font-bold bg-[#22D3EE]/20 text-[#22D3EE] border border-[#22D3EE]/40 flex items-center gap-1.5">
                    <Film className="w-3 h-3" />
                    <span>Live Trailer Background</span>
                  </span>
                )}
              </div>

              <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
                {game.title}
              </h1>

              <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-white/60">
                <div className="flex items-center gap-1 text-amber-400 font-bold">
                  <Star className="w-4 h-4 fill-amber-400" />
                  <span>{game.rating}</span>
                </div>
                <span>•</span>
                <span>{game.developer}</span>
                <span>•</span>
                <span>{game.platform?.join(', ')}</span>
                {game.releaseYear && (
                  <>
                    <span>•</span>
                    <span>{game.releaseYear}</span>
                  </>
                )}
              </div>

              <p className="text-sm sm:text-base text-white/70 leading-relaxed max-w-3xl">
                {game.description}
              </p>

              {/* Actions Button Bar */}
              <div className="flex flex-wrap items-center gap-3.5 pt-4">
                {/* 1. Official Steam App / Store Page Button */}
                {steamUrl && (
                  <a
                    href={steamUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#171a21] via-[#1b2838] to-[#2a475e] hover:from-[#1b2838] hover:to-[#223b52] text-white font-extrabold text-sm sm:text-base flex items-center gap-2.5 border border-[#66c0f4]/50 hover:border-[#66c0f4] shadow-[0_0_25px_rgba(102,192,244,0.35)] transition-all active:scale-95 group"
                    title={`Open ${game.title} on Steam`}
                  >
                    <svg className="w-5 h-5 fill-current text-[#66C0F4] group-hover:scale-110 transition-transform flex-shrink-0" viewBox="0 0 24 24">
                      <path d="M11.979 0C5.678 0 .511 4.86.022 11.037l6.432 2.658c.545-.371 1.203-.59 1.912-.59.063 0 .125.004.188.008l2.861-4.142V8.93c0-2.485 2.023-4.508 4.508-4.508 2.485 0 4.508 2.023 4.508 4.508s-2.023 4.508-4.508 4.508c-.021 0-.041 0-.062-.001l-4.085 2.872c0 .048.005.096.005.144 0 1.867-1.518 3.385-3.385 3.385-1.535 0-2.83-1.025-3.238-2.433L.43 15.38C1.83 20.378 6.486 24 11.979 24c6.627 0 12-5.373 12-12S18.606 0 11.979 0zm-3.597 18.053c0 .24-.047.47-.132.68l-2.062-.853c.15-.558.55-1.01 1.077-1.229.412.394.673.942.673 1.55l.444-.148zm7.541-9.123c-1.464 0-2.652-1.188-2.652-2.652s1.188-2.652 2.652-2.652 2.652 1.188 2.652 2.652-1.188 2.652-2.652 2.652zm-1.856 0c0-1.023.833-1.856 1.856-1.856s1.856.833 1.856 1.856-.833 1.856-1.856 1.856-1.856-.833-1.856-1.856z"/>
                    </svg>
                    <span>Steam</span>
                  </a>
                )}

                {/* 2. Launch Now Link (Web / Cloud Gaming) */}
                {Boolean(game.launchUrl && !game.launchUrl.includes('steampowered.com') && !game.launchUrl.includes('steam://')) && (
                  <a
                    href={game.launchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-6 py-3.5 rounded-2xl bg-[#22D3EE] hover:bg-[#38bdf8] text-black font-extrabold text-sm sm:text-base flex items-center gap-2.5 shadow-[0_0_25px_rgba(34,211,238,0.3)] transition-all active:scale-95"
                  >
                    <Rocket className="w-5 h-5" />
                    <span>Launch Now</span>
                  </a>
                )}

                {/* 3. Official Game Trailer Modal */}
                {game.trailerUrl && (
                  <button
                    onClick={() => setActiveMedia({
                      title: `${game.title} — Official Trailer`,
                      subtitle: `${game.developer || 'VIBE Games'} • Official Game Trailer`,
                      videoUrl: game.trailerUrl
                    })}
                    className="px-5 py-3.5 rounded-2xl liquid-glass font-bold text-sm sm:text-base flex items-center gap-2 border border-amber-400/40 text-amber-400 hover:bg-amber-400/10 transition-all active:scale-95"
                  >
                    <Film className="w-4 h-4" />
                    <span>Watch Trailer</span>
                  </button>
                )}

                {/* 4. uTorrent Download Button (Only for actual torrent / download links, not Steam) */}
                {Boolean(game.downloadUrl && !game.downloadUrl.includes('steampowered.com') && !game.downloadUrl.includes('steam://')) && (
                  <a
                    href={game.downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-6 py-3.5 rounded-2xl bg-[#39FF88]/15 hover:bg-[#39FF88]/25 text-[#39FF88] font-extrabold text-sm sm:text-base flex items-center gap-2.5 border border-[#39FF88]/40 shadow-[0_0_20px_rgba(57,255,136,0.15)] transition-all active:scale-95"
                    title="Download Game via uTorrent"
                  >
                    <Download className="w-5 h-5 text-[#39FF88]" />
                    <span>uTorrent</span>
                  </a>
                )}

                {/* 5. Save to Library */}
                <button
                  onClick={() => toggleSave('game', game)}
                  className={`px-5 py-3.5 rounded-2xl liquid-glass font-bold text-sm sm:text-base flex items-center gap-2 border transition-all active:scale-95 ${
                    saved
                      ? 'border-[#22D3EE] text-[#22D3EE] bg-[#22D3EE]/10'
                      : 'border-white/20 text-white hover:bg-white/10'
                  }`}
                >
                  <Bookmark className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
                  <span>{saved ? 'In My Games' : 'Save to Library'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SCREENSHOTS & SYSTEM SPECS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Screenshots Gallery with Click-to-Zoom */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-black text-white flex items-center gap-2">
              <span>Screenshots & Media</span>
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-white/10 text-white/60 font-mono">
                {screenshots.length} photos
              </span>
            </h3>
            <span className="text-xs text-white/40">Click any image to expand</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {screenshots.map((shot, i) => (
              <div
                key={i}
                onClick={() => setLightboxIndex(i)}
                className="group relative rounded-2xl overflow-hidden liquid-glass border border-white/10 shadow-lg aspect-video cursor-pointer"
              >
                <img
                  src={shot}
                  alt={`${game.title} screenshot ${i + 1}`}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <div className="p-3 rounded-full bg-black/60 text-white border border-white/20">
                    <Maximize2 className="w-5 h-5 text-[#22D3EE]" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* System Specs */}
        <div className="space-y-4">
          <h3 className="text-xl font-black text-white">Technical Specifications</h3>
          <div className="liquid-glass rounded-2xl p-5 border border-white/10 space-y-4 text-xs text-white/70">
            <div>
              <span className="font-bold text-white block mb-1 flex items-center gap-1.5">
                <Monitor className="w-3.5 h-3.5 text-[#22D3EE]" /> OS
              </span>
              <span>{game.systemRequirements?.os || 'Windows 10/11 64-bit or Modern Browser'}</span>
            </div>
            <div>
              <span className="font-bold text-white block mb-1 flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-[#22D3EE]" /> Processor
              </span>
              <span>{game.systemRequirements?.processor || 'Intel Core i5-8400 / AMD Ryzen 5 2600'}</span>
            </div>
            <div>
              <span className="font-bold text-white block mb-1 flex items-center gap-1.5">
                <HardDrive className="w-3.5 h-3.5 text-[#22D3EE]" /> Memory & Storage
              </span>
              <span>{game.systemRequirements?.memory || '8 GB RAM'} • {game.systemRequirements?.storage || '15 GB available space'}</span>
            </div>
            {game.systemRequirements?.graphics && (
              <div>
                <span className="font-bold text-white block mb-1 flex items-center gap-1.5">
                  <Gamepad2 className="w-3.5 h-3.5 text-[#22D3EE]" /> Graphics
                </span>
                <span>{game.systemRequirements?.graphics}</span>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* RECOMMENDED GAMES / SIMILAR TYPE OF GAMES */}
      {similar.length > 0 && (
        <section className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 mt-16">
          <div className="flex items-center justify-between mb-6">
            <div className="space-y-1">
              <h3 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2.5">
                <span>Recommended Games</span>
                <span className="text-xs px-2.5 py-1 rounded-full bg-[#22D3EE]/10 text-[#22D3EE] border border-[#22D3EE]/25 font-bold uppercase tracking-wider">
                  Similar & Trending
                </span>
              </h3>
              <p className="text-xs sm:text-sm text-white/50">
                Titles with similar {game.genre} gameplay and acclaimed player ratings
              </p>
            </div>
            <Link
              to="/games"
              className="text-xs sm:text-sm font-bold text-[#22D3EE] hover:underline flex items-center gap-1"
            >
              <span>Explore All</span>
              <span>&rarr;</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-4">
            {similar.map((g) => (
              <GameCard
                key={g._id}
                game={g}
                onPlayLaunch={(target) => setIsGameModalOpen(true)}
                className="w-full"
              />
            ))}
          </div>
        </section>
      )}

      {/* LIGHTBOX MODAL FOR SCREENSHOTS */}
      {lightboxIndex !== null && (
        <div
          onClick={() => setLightboxIndex(null)}
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex items-center justify-center p-4 sm:p-8 animate-fade-in"
        >
          <button
            onClick={() => setLightboxIndex(null)}
            className="absolute top-6 right-6 p-3 rounded-full liquid-glass hover:bg-white/20 text-white transition-all z-10"
            title="Close Lightbox (Esc)"
          >
            <X className="w-6 h-6" />
          </button>

          {screenshots.length > 1 && (
            <>
              <button
                onClick={handlePrevScreenshot}
                className="absolute left-4 sm:left-8 top-1/2 -translate-y-1/2 p-3 rounded-full liquid-glass hover:bg-white/20 text-white transition-all z-10"
                title="Previous Image"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                onClick={handleNextScreenshot}
                className="absolute right-4 sm:right-8 top-1/2 -translate-y-1/2 p-3 rounded-full liquid-glass hover:bg-white/20 text-white transition-all z-10"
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
              alt={`${game.title} view ${lightboxIndex + 1}`}
              className="max-w-full max-h-[80vh] object-contain"
            />
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full liquid-glass text-xs font-mono text-white/80 border border-white/20">
              {lightboxIndex + 1} / {screenshots.length}
            </div>
          </div>
        </div>
      )}

      {/* Playable Game Modal */}
      <PlayableGameModal
        isOpen={isGameModalOpen}
        onClose={() => setIsGameModalOpen(false)}
        game={game}
      />

      {/* Media Player for Trailer & Authorized Stream */}
      <MediaPlayer
        isOpen={!!activeMedia}
        onClose={() => setActiveMedia(null)}
        title={activeMedia?.title}
        subtitle={activeMedia?.subtitle}
        videoUrl={activeMedia?.videoUrl}
      />
    </div>
  );
};

export default GameDetailsPage;
