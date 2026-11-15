import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Gamepad2, Bookmark, Star, ExternalLink, Cpu, HardDrive, Monitor, ArrowLeft, Film, Download, Rocket, Play } from 'lucide-react';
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
  const [activeTrailer, setActiveTrailer] = useState(null);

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
      {/* BANNER HERO */}
      <section className="relative w-full min-h-[70vh] flex items-end">
        <div className="absolute inset-0">
          <img
            src={game.banner}
            alt={game.title}
            className="w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#171717] via-[#06110C]/80 to-black/30" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#06110C] via-[#06110C]/70 to-transparent" />
        </div>

        {/* Back Link */}
        <Link
          to="/games"
          className="absolute top-6 left-6 z-20 flex items-center gap-1.5 px-4 py-2 rounded-xl liquid-glass text-xs font-semibold text-white/80 hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>All Games</span>
        </Link>

        {/* Content */}
        <div className="relative w-full px-4 sm:px-8 lg:px-12 xl:px-16 py-12 z-10">
          <div className="flex flex-col md:flex-row gap-8 items-start">
            <div className="w-52 sm:w-64 flex-shrink-0 rounded-2xl overflow-hidden liquid-glass-elevated border border-white/20 shadow-2xl">
              <SafeImage
                src={game.thumbnail}
                alt={game.title}
                type="game"
                className="w-full aspect-video object-cover"
              />
            </div>

            <div className="flex-1 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#A31C1B] text-white">
                  {game.genre}
                </span>
                {game.isEmbedded && (
                  <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/90 text-black">
                    Instant Playable in Browser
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
              </div>

              <p className="text-sm sm:text-base text-white/70 leading-relaxed max-w-3xl">
                {game.description}
              </p>

              {/* Actions */}
              <div className="flex flex-wrap items-center gap-3.5 pt-4">
                {/* 1. Embedded Browser Playable Engine */}
                {game.isEmbedded && (
                  <button
                    onClick={() => setIsGameModalOpen(true)}
                    className="px-6 py-3.5 rounded-2xl bg-[#22D3EE] hover:bg-[#38bdf8] text-black font-extrabold text-sm sm:text-base flex items-center gap-2.5 shadow-[0_0_25px_rgba(34,211,238,0.3)] transition-all active:scale-95"
                  >
                    <Gamepad2 className="w-5 h-5" />
                    <span>Play Game Now</span>
                  </button>
                )}

                {/* 2. Launch Now Link (Web / Cloud Gaming) */}
                {game.launchUrl && (
                  <a
                    href={game.launchUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`px-6 py-3.5 rounded-2xl font-extrabold text-sm sm:text-base flex items-center gap-2.5 transition-all active:scale-95 ${
                      !game.isEmbedded
                        ? 'bg-[#22D3EE] hover:bg-[#38bdf8] text-black shadow-[0_0_25px_rgba(34,211,238,0.3)]'
                        : 'liquid-glass border border-[#22D3EE]/40 text-[#22D3EE] hover:bg-[#22D3EE]/10'
                    }`}
                  >
                    <Rocket className="w-5 h-5" />
                    <span>Launch Now</span>
                  </a>
                )}

                {/* 3. Official Game Trailer */}
                {game.trailerUrl && (
                  <button
                    onClick={() => setActiveTrailer({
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

                {/* 4. Game Download Link */}
                {game.downloadUrl && (
                  <a
                    href={game.downloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    download
                    className="px-6 py-3.5 rounded-2xl bg-[#39FF88]/15 hover:bg-[#39FF88]/25 text-[#39FF88] font-extrabold text-sm sm:text-base flex items-center gap-2.5 border border-[#39FF88]/40 shadow-[0_0_20px_rgba(57,255,136,0.15)] transition-all active:scale-95"
                    title="Download Game Setup / ROM"
                  >
                    <Download className="w-5 h-5 text-[#39FF88]" />
                    <span>Download Game</span>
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

      {/* SYSTEM REQUIREMENTS & SCREENSHOTS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Screenshots */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-xl font-bold text-white">Screenshots & Media</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {game.screenshots?.map((shot, i) => (
              <img
                key={i}
                src={shot}
                alt={`${game.title} screen ${i + 1}`}
                className="rounded-2xl w-full aspect-video object-cover liquid-glass border border-white/10 shadow-lg"
              />
            ))}
          </div>
        </div>

        {/* System Specs */}
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-white">Technical Specifications</h3>
          <div className="liquid-glass rounded-2xl p-5 border border-white/10 space-y-3.5 text-xs text-white/70">
            <div>
              <span className="font-bold text-white block mb-0.5 flex items-center gap-1.5">
                <Monitor className="w-3.5 h-3.5 text-[#A31C1B]" /> OS
              </span>
              <span>{game.systemRequirements?.os || 'Modern Web Browser'}</span>
            </div>
            <div>
              <span className="font-bold text-white block mb-0.5 flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-[#A31C1B]" /> Processor
              </span>
              <span>{game.systemRequirements?.processor || 'Dual Core 2.0 GHz+'}</span>
            </div>
            <div>
              <span className="font-bold text-white block mb-0.5 flex items-center gap-1.5">
                <HardDrive className="w-3.5 h-3.5 text-[#A31C1B]" /> Memory & Storage
              </span>
              <span>{game.systemRequirements?.memory || '4 GB RAM'} • {game.systemRequirements?.storage || '100 MB'}</span>
            </div>
          </div>
        </div>
      </section>

      {/* SIMILAR GAMES */}
      {similar.length > 0 && (
        <section className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 mt-14">
          <h3 className="text-xl sm:text-2xl font-bold text-white mb-6">
            More {game.genre} Games
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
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

      {/* Playable Game Modal */}
      <PlayableGameModal
        isOpen={isGameModalOpen}
        onClose={() => setIsGameModalOpen(false)}
        game={game}
      />

      {/* Game Trailer Stream Modal */}
      <MediaPlayer
        isOpen={!!activeTrailer}
        onClose={() => setActiveTrailer(null)}
        title={activeTrailer?.title}
        subtitle={activeTrailer?.subtitle}
        videoUrl={activeTrailer?.videoUrl}
      />
    </div>
  );
};

export default GameDetailsPage;
