import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Play, Bookmark, Star, Calendar, Layers, Clock, ArrowLeft, Download, Film } from 'lucide-react';
import API from '../../services/api';
import { useLibrary } from '../../context/LibraryContext';
import AnimeCard from '../../components/cards/AnimeCard';
import MediaPlayer from '../../components/players/MediaPlayer';
import PageLoader from '../../components/common/PageLoader';
import SafeImage from '../../components/common/SafeImage';

const AnimeDetailsPage = () => {
  const { id } = useParams();
  const { isSaved, toggleSave } = useLibrary();

  const [anime, setAnime] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSeasonIdx, setSelectedSeasonIdx] = useState(0);
  const [activeEpisode, setActiveEpisode] = useState(null);
  const [trailerModalOpen, setTrailerModalOpen] = useState(false);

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
  const firstEp = currentSeason.episodes?.[0];

  return (
    <div className="min-h-screen pb-32">
      {/* CINEMATIC BACKDROP HERO */}
      <section className="relative w-full min-h-[75vh] flex items-end">
        <div className="absolute inset-0">
          <img
            src={anime.backdropUrl}
            alt={anime.title}
            className="w-full h-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-[#080808]/75 to-black/30" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#080808] via-[#080808]/60 to-transparent" />
        </div>

        {/* Back Link */}
        <Link
          to="/anime"
          className="absolute top-6 left-6 z-20 flex items-center gap-1.5 px-4 py-2 rounded-xl liquid-glass text-xs font-semibold text-white/80 hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Anime Zone</span>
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
                {Boolean((firstEp?.videoUrl && firstEp.videoUrl.trim()) || (anime.videoUrl && anime.videoUrl.trim())) && (
                  <button
                    onClick={() => setActiveEpisode(firstEp)}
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
                    href={anime.downloadUrl || firstEp?.downloadUrl}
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

        {/* Episode Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {currentSeason.episodes?.map((ep) => (
            <div
              key={ep.episodeNumber}
              onClick={() => setActiveEpisode(ep)}
              className="group liquid-glass rounded-2xl p-3 border border-white/10 hover:border-[#F43F5E]/60 cursor-pointer transition-all hover:-translate-y-1"
            >
              <div className="relative aspect-video rounded-xl overflow-hidden bg-black/50 mb-3">
                <img
                  src={ep.thumbnail || anime.backdropUrl}
                  alt={ep.title}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="w-10 h-10 rounded-full bg-[#F43F5E] text-white flex items-center justify-center shadow-lg">
                    <Play className="w-5 h-5 ml-0.5 fill-white" />
                  </div>
                </div>
                <span className="absolute bottom-2 right-2 text-[10px] font-mono px-1.5 py-0.5 rounded bg-black/80 text-white">
                  {ep.duration || '24 min'}
                </span>
              </div>

              <div>
                <div className="text-[11px] font-bold text-[#F43F5E] mb-0.5">
                  Episode {ep.episodeNumber}
                </div>
                <h4 className="text-sm font-bold text-white truncate group-hover:text-[#F43F5E] transition-colors">
                  {ep.title}
                </h4>
                {ep.synopsis && (
                  <p className="text-xs text-[#CDCBCA]/60 line-clamp-2 mt-1">
                    {ep.synopsis}
                  </p>
                )}

                {/* Explicit Episode Action Buttons */}
                <div className="flex items-center justify-between gap-2 pt-2.5 mt-2 border-t border-white/10">
                  <span className="text-[11px] font-mono text-white/50">{ep.duration || '24 min'}</span>
                  <div className="flex items-center gap-2">
                    {(ep.downloadUrl || anime.downloadUrl || ep.videoUrl) && (
                      <a
                        href={ep.downloadUrl || anime.downloadUrl || ep.videoUrl}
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
                      onClick={() => setActiveEpisode(ep)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F43F5E]/20 hover:bg-[#F43F5E] text-[#F43F5E] hover:text-white text-xs font-bold transition-all border border-[#F43F5E]/30"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Play</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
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
