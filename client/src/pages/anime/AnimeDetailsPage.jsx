import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Play, Bookmark, Star, Calendar, Layers, Clock, ArrowLeft, Download, Film } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import API from '../../services/api';
import { useLibrary } from '../../context/LibraryContext';
import AnimeCard from '../../components/cards/AnimeCard';
import MediaPlayer from '../../components/players/MediaPlayer';
import PageLoader from '../../components/common/PageLoader';
import SafeImage from '../../components/common/SafeImage';
import { safeExternalUrl, toGoogleDriveDownloadUrl } from '../../utils/url';

const AnimeDetailsPage = () => {
  const { id } = useParams();
  const { isSaved, toggleSave } = useLibrary();

  const [anime, setAnime] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSeasonIdx, setSelectedSeasonIdx] = useState(0);
  const [activeEpisode, setActiveEpisode] = useState(null);
  const [hoveredEpisode, setHoveredEpisode] = useState(null);
  const [autoNext, setAutoNext] = useState(true);
  const [trailerModalOpen, setTrailerModalOpen] = useState(false);

  // Sync background trailer playback & audio with global Settings
  const [autoplayVideo, setAutoplayVideo] = useState(() => {
    return localStorage.getItem('vibe_ambient_trailer_video') !== 'false';
  });
  const [isMuted, setIsMuted] = useState(() => {
    return localStorage.getItem('vibe_autoplay_trailer_audio') === 'false';
  });
  const trailerIframeRef = useRef(null);
  const directVideoRef = useRef(null);

  useEffect(() => {
    const handleSettingsSync = () => {
      setAutoplayVideo(localStorage.getItem('vibe_ambient_trailer_video') !== 'false');
      setIsMuted(localStorage.getItem('vibe_autoplay_trailer_audio') === 'false');
    };
    window.addEventListener('vibe-settings-updated', handleSettingsSync);
    window.addEventListener('storage', handleSettingsSync);
    return () => {
      window.removeEventListener('vibe-settings-updated', handleSettingsSync);
      window.removeEventListener('storage', handleSettingsSync);
    };
  }, []);

  const ytTrailerId = useMemo(() => {
    if (!anime?.trailerUrl) return null;
    const match = anime.trailerUrl.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/);
    return match ? match[1] : null;
  }, [anime?.trailerUrl]);

  const isDirectVideo = useMemo(
    () => Boolean(anime?.trailerUrl && /\.(mp4|webm|ogg|m3u8)(\?|$)/i.test(anime.trailerUrl)),
    [anime?.trailerUrl]
  );

  useEffect(() => {
    const sendCmd = (func, args = []) => {
      try {
        trailerIframeRef.current?.contentWindow?.postMessage(
          JSON.stringify({ event: 'command', func, args }),
          '*'
        );
      } catch (e) {}
    };
    if (activeEpisode || trailerModalOpen || !autoplayVideo) {
      sendCmd('pauseVideo');
      if (directVideoRef.current) directVideoRef.current.pause();
    } else if (ytTrailerId || isDirectVideo) {
      sendCmd('playVideo');
      sendCmd(isMuted ? 'mute' : 'unMute');
      if (!isMuted) sendCmd('setVolume', [100]);
      if (directVideoRef.current) {
        directVideoRef.current.muted = isMuted;
        directVideoRef.current.play().catch(() => {});
      }
    }
  }, [activeEpisode, trailerModalOpen, autoplayVideo, isMuted, ytTrailerId, isDirectVideo]);

  useEffect(() => {
    const fetchAnime = async () => {
      try {
        setLoading(true);
        const res = await API.get(`/anime/${id}`);
        if (res.data.success) {
          setAnime(res.data.data);
          setRelated(res.data.related || []);
        }
      } catch (err) {
        console.error('[Anime Details Error]', err);
      } finally {
        setLoading(false);
      }
    };
    fetchAnime();
    window.scrollTo(0, 0);
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 min-h-[75vh] flex items-center justify-center">
        <PageLoader text="LOADING ANIME SERIES..." />
      </div>
    );
  }

  if (!anime) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6">
        <h2 className="text-2xl font-bold text-white mb-2">Anime Not Found</h2>
        <Link to="/anime" className="text-sm font-semibold text-[#F43F5E] hover:underline">
          &larr; Back to Anime
        </Link>
      </div>
    );
  }

  const saved = isSaved('anime', anime._id);
  
  // Resolve episodes list (from database seasons or generated from totalEpisodes)
  let resolvedSeasons = anime.seasons && anime.seasons.length > 0 && anime.seasons[0].episodes?.length > 0
    ? anime.seasons
    : [];

  if (resolvedSeasons.length === 0) {
    const epCount = parseInt(anime.totalEpisodes) || 12;
    const episodes = [];
    for (let i = 1; i <= epCount; i++) {
      episodes.push({
        episodeNumber: i,
        title: `Episode ${i}`,
        duration: '24 min',
        videoUrl: anime.episodeUrl || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
        downloadUrl: anime.downloadUrl || '',
        thumbnail: anime.backdropUrl || ''
      });
    }
    resolvedSeasons = [
      {
        seasonNumber: 1,
        title: 'Season 1',
        episodes
      }
    ];
  }

  const seasons = resolvedSeasons;
  const currentSeason = seasons[selectedSeasonIdx] || seasons[0];
  const currentEpisodes = currentSeason.episodes || [];
  const firstEp = currentEpisodes[0];

  const activeEpIdx = activeEpisode
    ? currentEpisodes.findIndex((ep) => ep.episodeNumber === activeEpisode.episodeNumber)
    : -1;

  let nextEpisode = null;
  let nextSeasonIdx = selectedSeasonIdx;
  if (activeEpIdx >= 0 && activeEpIdx < currentEpisodes.length - 1) {
    nextEpisode = currentEpisodes[activeEpIdx + 1];
  } else if (activeEpIdx >= 0 && selectedSeasonIdx < seasons.length - 1) {
    const upcomingSeason = seasons[selectedSeasonIdx + 1];
    if (upcomingSeason?.episodes?.length > 0) {
      nextEpisode = upcomingSeason.episodes[0];
      nextSeasonIdx = selectedSeasonIdx + 1;
    }
  }

  const handlePlayNext = () => {
    if (!nextEpisode) return;
    if (nextSeasonIdx !== selectedSeasonIdx) {
      setSelectedSeasonIdx(nextSeasonIdx);
    }
    setActiveEpisode(nextEpisode);
  };

  return (
    <div className="min-h-screen pb-32">
      {/* CINEMATIC BACKDROP HERO */}
      <section className="relative w-full min-h-[75vh] flex items-end overflow-hidden">
        <div className="absolute inset-0 pointer-events-none select-none overflow-hidden bg-black">
          {autoplayVideo && ytTrailerId && !activeEpisode && !trailerModalOpen ? (
            <iframe
              ref={trailerIframeRef}
              src={`https://www.youtube.com/embed/${ytTrailerId}?autoplay=1&mute=${isMuted ? 1 : 0}&controls=0&playsinline=1&rel=0&showinfo=0&modestbranding=1&enablejsapi=1&loop=1&playlist=${ytTrailerId}&origin=${typeof window !== 'undefined' ? encodeURIComponent(window.location.origin) : ''}&iv_load_policy=3&disablekb=1`}
              title={`${anime.title} Background Trailer`}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[100vw] h-[56.25vw] min-h-full min-w-[177.77vh] opacity-90"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              tabIndex="-1"
            />
          ) : autoplayVideo && isDirectVideo && !activeEpisode && !trailerModalOpen ? (
            <video
              ref={directVideoRef}
              src={anime.trailerUrl}
              autoPlay
              loop
              muted={isMuted}
              playsInline
              className="w-full h-full object-cover opacity-90"
            />
          ) : (
            <img
              src={anime.backdropUrl}
              alt={anime.title}
              className="w-full h-full object-cover object-top"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-[#080808]/60 to-black/25" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#080808] via-[#080808]/55 to-transparent" />
        </div>

        {/* Back Link */}
        <Link
          to="/anime"
          className="absolute top-20 sm:top-24 left-4 sm:left-6 z-30 flex items-center gap-1.5 px-4 py-2 rounded-xl liquid-glass text-xs font-semibold text-white/90 hover:text-white border border-white/15 transition-all active:scale-95"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Anime</span>
        </Link>

        {/* Info Container */}
        <div className="relative w-full px-4 sm:px-8 lg:px-12 xl:px-16 py-12 z-10">
          <div className="flex flex-col md:flex-row gap-8 items-start">
            <div className="w-48 sm:w-60 flex-shrink-0 rounded-2xl overflow-hidden liquid-glass-elevated border border-white/20 shadow-2xl">
              <SafeImage
                src={anime.posterUrl}
                alt={anime.title}
                type="anime"
                className="w-full aspect-[2/3] object-cover"
              />
            </div>

            <div className="flex-1 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                {anime.genres?.map((g) => (
                  <span
                    key={g}
                    className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-white/10 text-[#CDCBCA] border border-white/10"
                  >
                    {g}
                  </span>
                ))}
              </div>

              <div>
                <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
                  {anime.title}
                </h1>
                {anime.altTitle && (
                  <p className="text-base text-[#CDCBCA]/60 font-light mt-1">
                    {anime.altTitle}
                  </p>
                )}
              </div>

              {/* Meta stats */}
              <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-[#CDCBCA]">
                <div className="flex items-center gap-1 text-amber-400 font-bold">
                  <Star className="w-4 h-4 fill-amber-400" />
                  <span>{anime.rating}</span>
                </div>
                <span>•</span>
                <span className="font-bold text-[#F43F5E]">{anime.status}</span>
                <span>•</span>
                <div className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  <span>{anime.releaseYear}</span>
                </div>
                <span>•</span>
                <div className="flex items-center gap-1">
                  <Layers className="w-4 h-4" />
                  <span>{anime.totalEpisodes} Episodes</span>
                </div>
              </div>

              <p className="text-sm sm:text-base text-[#CDCBCA] leading-relaxed max-w-3xl">
                {anime.synopsis}
              </p>

              {/* CTA Actions */}
              <div className="flex flex-wrap items-center gap-4 pt-4">
                {Boolean((firstEp?.videoUrl && firstEp.videoUrl.trim()) || (anime.episodeUrl && anime.episodeUrl.trim()) || (anime.videoUrl && anime.videoUrl.trim())) && (
                  <button
                    onClick={() => setActiveEpisode(firstEp || { episodeNumber: 1, title: 'Episode 1', videoUrl: anime.episodeUrl || anime.videoUrl })}
                    className="px-7 py-3.5 rounded-2xl bg-[#F43F5E] hover:bg-[#fb7185] text-white font-extrabold text-sm sm:text-base flex items-center gap-2.5 shadow-[0_0_20px_rgba(244,63,94,0.35)] transition-all active:scale-95"
                  >
                    <Play className="w-5 h-5 fill-white" />
                    <span>Watch Episode 1</span>
                  </button>
                )}

                {anime.trailerUrl && (
                  <button
                    onClick={() => setTrailerModalOpen(true)}
                    className="px-6 py-3.5 rounded-2xl liquid-glass font-bold text-sm sm:text-base flex items-center gap-2 border border-amber-400/40 text-amber-400 hover:bg-amber-400/10 transition-all active:scale-95"
                  >
                    <Film className="w-4 h-4" />
                    <span>Watch Trailer</span>
                  </button>
                )}

                {(anime.downloadUrl || firstEp?.downloadUrl) && (
                  <a
                    href={safeExternalUrl(toGoogleDriveDownloadUrl(anime.downloadUrl || firstEp?.downloadUrl))}
                    target="_blank"
                    rel="noopener noreferrer"
                    download
                    className="px-6 py-3.5 rounded-2xl bg-[#39FF88]/15 hover:bg-[#39FF88]/25 text-[#39FF88] font-extrabold text-sm sm:text-base flex items-center gap-2.5 border border-[#39FF88]/40 shadow-[0_0_20px_rgba(57,255,136,0.15)] transition-all active:scale-95"
                  >
                    <Download className="w-5 h-5 text-[#39FF88]" />
                    <span>Download Episode</span>
                  </a>
                )}

                <button
                  onClick={() => toggleSave('anime', anime)}
                  className={`px-5 py-3.5 rounded-2xl liquid-glass font-bold text-sm sm:text-base flex items-center gap-2 border transition-all active:scale-95 ${
                    saved
                      ? 'border-[#F43F5E] text-[#F43F5E] bg-[#F43F5E]/10'
                      : 'border-white/20 text-white hover:bg-white/10'
                  }`}
                >
                  <Bookmark className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
                  <span>{saved ? 'In Anime List' : 'Add to Anime List'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* EPISODE LIST SECTION */}
      <section className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 mt-10">
        <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-6">
          <h3 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
            <span>Episodes</span>
            <span className="text-sm font-normal text-white/50">({currentSeason.episodes?.length || 0})</span>
          </h3>

          <div className="flex flex-wrap items-center gap-2">
            {/* Auto Next Episode Toggle */}
            <button
              type="button"
              onClick={() => setAutoNext((prev) => !prev)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                autoNext
                  ? 'bg-[#F43F5E]/20 border-[#F43F5E]/50 text-[#F43F5E]'
                  : 'liquid-glass border-white/10 text-white/60 hover:text-white'
              }`}
              title="Automatically play the next episode when the current one ends"
            >
              Auto Next: {autoNext ? 'ON' : 'OFF'}
            </button>

            {/* Season Selector tabs */}
            {seasons.length > 1 && (
              <div className="flex items-center gap-2">
                {seasons.map((s, idx) => (
                  <button
                    key={s.seasonNumber || idx}
                    onClick={() => setSelectedSeasonIdx(idx)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      idx === selectedSeasonIdx
                        ? 'bg-[#F43F5E] text-white shadow'
                        : 'liquid-glass text-white/70 hover:text-white'
                    }`}
                  >
                    {s.title || `Season ${s.seasonNumber}`}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Episode Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {currentSeason.episodes?.map((ep) => {
            const isHovered = hoveredEpisode === ep.episodeNumber;
            return (
              <div
                key={ep.episodeNumber}
                onMouseEnter={() => setHoveredEpisode(ep.episodeNumber)}
                onMouseLeave={() => setHoveredEpisode(null)}
                onClick={() => setActiveEpisode(ep)}
                className={`group relative liquid-glass rounded-2xl p-3.5 border border-white/10 hover:border-[#F43F5E]/60 cursor-pointer transition-colors ${
                  isHovered ? 'z-40' : 'z-10'
                }`}
              >
                {/* Default: Episode Name Only */}
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold text-[#F43F5E] mb-0.5">
                      Episode {ep.episodeNumber}
                    </div>
                    <h4 className="text-sm font-bold text-white truncate group-hover:text-[#F43F5E] transition-colors">
                      {ep.title}
                    </h4>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-lg bg-white/5 text-white/60 border border-white/10 flex-shrink-0">
                    {ep.duration || '24 min'}
                  </span>
                </div>

                {/* On Hover: Solid Opaque Pop-Up Video Format Preview */}
                <AnimatePresence>
                  {isHovered && (
                    <motion.div
                      key="episode-video-popup"
                      initial={{ opacity: 0, scale: 0.94, y: -4 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.94, y: -4 }}
                      transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                      className="
                        absolute top-0 left-0 right-0 z-50
                        rounded-2xl p-3 bg-[#0B0E17]
                        border border-[#F43F5E]/60
                        shadow-[0_24px_60px_rgba(0,0,0,0.98),0_0_30px_rgba(244,63,94,0.22)]
                      "
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="text-[11px] font-bold text-[#F43F5E]">
                            Episode {ep.episodeNumber} • {ep.title}
                          </div>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-white/5 text-white/75 border border-white/10 flex-shrink-0">
                            {ep.duration || '24 min'}
                          </span>
                        </div>
                        {ep.synopsis && (
                          <p className="text-xs text-[#CDCBCA]/70 line-clamp-2">
                            {ep.synopsis}
                          </p>
                        )}

                        {/* Explicit Episode Action Buttons */}
                        <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
                          {(ep.downloadUrl || anime.downloadUrl || ep.videoUrl) && (
                            <a
                              href={safeExternalUrl(toGoogleDriveDownloadUrl(ep.downloadUrl || anime.downloadUrl || ep.videoUrl))}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-[#F43F5E] text-white text-xs font-bold transition-all shadow-sm"
                              title={`Download Episode ${ep.episodeNumber}`}
                            >
                              <Download className="w-3.5 h-3.5 text-[#F43F5E] group-hover:text-white" />
                              <span>Download</span>
                            </a>
                          )}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveEpisode(ep);
                            }}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F43F5E]/20 hover:bg-[#F43F5E] text-[#F43F5E] hover:text-white text-xs font-bold transition-all border border-[#F43F5E]/30"
                          >
                            <Play className="w-3.5 h-3.5 fill-current" />
                            <span>Play</span>
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </section>

      {/* RELATED ANIME */}
      {related.length > 0 && (
        <section className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 mt-14">
          <h3 className="text-xl sm:text-2xl font-bold text-white mb-6">
            Related & Recommended Anime
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {related.map((a) => (
              <AnimeCard key={a._id} anime={a} className="w-full" />
            ))}
          </div>
        </section>
      )}

      {/* Episode Video Player */}
      {activeEpisode && (
        <MediaPlayer
          isOpen={!!activeEpisode}
          onClose={() => setActiveEpisode(null)}
          title={`${anime.title} — Episode ${activeEpisode.episodeNumber}`}
          subtitle={activeEpisode.title}
          videoUrl={activeEpisode.videoUrl || anime.episodeUrl || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4'}
          downloadUrl={activeEpisode.downloadUrl || anime.downloadUrl || activeEpisode.videoUrl}
          itemType="anime"
          itemId={anime._id}
          seasonNumber={currentSeason.seasonNumber}
          episodeNumber={activeEpisode.episodeNumber}
          hasNext={!!nextEpisode}
          nextLabel={nextEpisode ? `Episode ${nextEpisode.episodeNumber}: ${nextEpisode.title}` : ''}
          autoPlayNext={autoNext}
          onNext={handlePlayNext}
        />
      )}

      {/* Official Trailer Player */}
      {trailerModalOpen && (
        <MediaPlayer
          isOpen={trailerModalOpen}
          onClose={() => setTrailerModalOpen(false)}
          title={`${anime.title} — Official Trailer`}
          subtitle="Official Anime Trailer"
          videoUrl={anime.trailerUrl}
          itemType="anime"
          itemId={anime._id}
        />
      )}
    </div>
  );
};

export default AnimeDetailsPage;
