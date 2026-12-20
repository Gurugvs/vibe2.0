import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Play, Info, Sparkles, ChevronLeft, ChevronRight, Sliders, RefreshCw, AlertCircle } from 'lucide-react';
import API from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useLibrary } from '../../context/LibraryContext';
import { useMusicPlayer } from '../../context/MusicPlayerContext';
import ContentCarousel from '../../components/common/ContentCarousel';
import MovieCard from '../../components/cards/MovieCard';
import AnimeCard from '../../components/cards/AnimeCard';
import SongCard from '../../components/cards/SongCard';
import GameCard from '../../components/cards/GameCard';
import MediaPlayer from '../../components/players/MediaPlayer';
import PlayableGameModal from '../../components/games/PlayableGameModal';
import { BannerSkeleton, CardSkeleton } from '../../components/common/LoadingSkeleton';
import SafeImage from '../../components/common/SafeImage';

const DEFAULT_SECTIONS = [
  { type: 'hero', title: 'Featured Premiere', isEnabled: true },
  { type: 'continueWatching', title: 'Continue Watching', isEnabled: true, itemLimit: 8 },
  { type: 'recentlyPlayed', title: 'Recently Played', isEnabled: true, itemLimit: 8 },
  { type: 'movies', title: 'Trending Movies', isEnabled: true, itemLimit: 10 },
  { type: 'anime', title: 'Trending Anime', isEnabled: true, itemLimit: 10 },
  { type: 'music', title: 'Popular Music', isEnabled: true, itemLimit: 10 },
  { type: 'games', title: 'Popular Games', isEnabled: true, itemLimit: 10 },
  { type: 'recommended', title: 'Recommended For You', isEnabled: true, itemLimit: 8 },
];

const resolveAnimeEpisodeVideo = (anime, seasonNum, episodeNum) => {
  if (!anime) return '';
  if (Array.isArray(anime.seasons)) {
    const season = anime.seasons.find((s) => s.seasonNumber === seasonNum) || anime.seasons[0];
    if (season && Array.isArray(season.episodes)) {
      const ep = season.episodes.find((e) => e.episodeNumber === episodeNum) || season.episodes[0];
      if (ep?.videoUrl) return ep.videoUrl;
    }
  }
  return anime.videoUrl || '';
};

const HomePage = () => {
  const { user, isAdmin } = useAuth();
  const { continueWatching } = useLibrary();
  const { playTrack } = useMusicPlayer();
  const navigate = useNavigate();

  const [homeData, setHomeData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeBannerIdx, setActiveBannerIdx] = useState(0);
  const [isBannerPaused, setIsBannerPaused] = useState(false);

  // Player Modals
  const [activeMedia, setActiveMedia] = useState(null);
  const [activeGame, setActiveGame] = useState(null);

  const fetchHomeData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await API.get('/home');
      if (res.data?.success) {
        setHomeData(res.data.data);
        setActiveBannerIdx(0);
      } else {
        setError('Unable to load homepage feed.');
      }
    } catch (err) {
      console.error('[Home Data Error]', err);
      setError(err.response?.data?.message || 'Unable to connect to the server. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHomeData();
  }, [fetchHomeData]);

  // Auto-rotate hero banners every 7s unless paused on hover
  useEffect(() => {
    if (isBannerPaused || !homeData?.banners || homeData.banners.length <= 1) return;
    const timer = setInterval(() => {
      setActiveBannerIdx((prev) => (prev + 1) % homeData.banners.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [homeData, isBannerPaused]);

  if (loading) {
    return (
      <div className="min-h-screen pb-32 w-full space-y-10">
        <BannerSkeleton />
        <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 space-y-8">
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
            {Array.from({ length: 5 }).map((_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error && !homeData) {
    return (
      <div className="min-h-[75vh] w-full px-4 flex items-center justify-center">
        <div className="max-w-md w-full p-8 rounded-3xl liquid-glass border border-white/15 text-center space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-red-500/15 border border-red-500/30 flex items-center justify-center mx-auto text-red-400">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h2 className="text-xl font-bold text-white">Failed to Load Home Feed</h2>
          <p className="text-sm text-white/65">{error}</p>
          <button
            type="button"
            onClick={fetchHomeData}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm text-[#08090B] transition-transform hover:scale-105 active:scale-95 cursor-pointer"
            style={{ backgroundColor: 'var(--theme-accent, #FFC900)' }}
          >
            <RefreshCw className="w-4 h-4" />
            <span>Retry</span>
          </button>
        </div>
      </div>
    );
  }

  const banners = homeData?.banners || [];
  const currentBanner = banners[activeBannerIdx] || banners[0];

  const activeSections = (homeData?.sections && homeData.sections.length > 0)
    ? homeData.sections
    : DEFAULT_SECTIONS;

  const hasHeroConfig = activeSections.some((s) => s.type === 'hero');
  const showHero = !hasHeroConfig || activeSections.some((s) => s.type === 'hero' && s.isEnabled !== false);

  const handleContinueWatchingClick = (item) => {
    const content = item.content;
    if (!content) return;

    if (item.itemType === 'song') {
      playTrack(content);
      return;
    }

    if (item.itemType === 'anime') {
      const epVideo = resolveAnimeEpisodeVideo(content, item.seasonNumber, item.episodeNumber);
      if (epVideo) {
        setActiveMedia({
          title: content.title,
          subtitle: `Season ${item.seasonNumber || 1} Ep ${item.episodeNumber || 1}`,
          videoUrl: epVideo,
          itemType: 'anime',
          itemId: content._id,
        });
      } else {
        navigate(`/anime/${content._id}`);
      }
      return;
    }

    if (content.videoUrl) {
      setActiveMedia({
        title: content.title,
        subtitle: content.releaseYear ? `${content.releaseYear}` : '',
        videoUrl: content.videoUrl,
        itemType: item.itemType,
        itemId: content._id,
      });
    } else {
      navigate(`/movies/${content._id}`);
    }
  };

  const renderSection = (section, idx) => {
    const heading = section.customHeading?.trim() || section.title;
    const limit = section.itemLimit || 10;

    switch (section.type) {
      case 'continueWatching': {
        const validItems = (continueWatching || [])
          .filter((item) => item && (item.itemType === 'movie' || item.itemType === 'anime' || item.itemType === 'song') && item.content)
          .slice(0, limit);
        if (!user || validItems.length === 0) return null;

        return (
          <ContentCarousel
            key={section._id || `continue-${idx}`}
            title={heading || 'Continue Watching'}
            subtitle="Pick up right where you left off"
          >
            {validItems.map((item) => {
              const progressPct = item.durationSeconds > 0 ? (item.progressSeconds / item.durationSeconds) * 100 : 35;
              const content = item.content;
              const isSong = item.itemType === 'song';

              return (
                <div
                  key={item._id}
                  role="button"
                  tabIndex={0}
                  onClick={() => handleContinueWatchingClick(item)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleContinueWatchingClick(item);
                    }
                  }}
                  className="group relative flex-shrink-0 w-72 sm:w-80 rounded-2xl liquid-glass overflow-hidden cursor-pointer hover:-translate-y-2 hover:shadow-[0_16px_32px_rgba(0,0,0,0.6)] transition-all duration-300 border border-white/15 hover:border-[var(--theme-accent)]/60 focus:outline-none focus:ring-2 focus:ring-[var(--theme-accent)]"
                >
                  <div className="relative aspect-video w-full overflow-hidden bg-black/40">
                    <SafeImage
                      src={content.backdropUrl || content.posterUrl || content.coverUrl || content.thumbnail}
                      alt={content.title}
                      type={item.itemType || 'default'}
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />

                    {/* Hover Gradient Overlay + Animated Title */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#090B10] via-[#090B10]/55 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3 z-10">
                      <div className="transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300 ease-out">
                        <h4 className="text-xs sm:text-sm font-bold text-white truncate drop-shadow-sm">
                          {content.title}
                        </h4>
                        <p className="text-[11px] text-white/70 capitalize">
                          {isSong
                            ? `Music • ${content.artist || 'Track'}`
                            : item.itemType === 'anime'
                              ? `Anime • S${item.seasonNumber || 1} E${item.episodeNumber || 1}`
                              : `${item.itemType} • Resume`}
                        </p>
                      </div>
                    </div>

                    {/* Bottom Progress Bar (Revealed on Hover) */}
                    <div className="absolute bottom-0 inset-x-0 h-1.5 bg-white/15 z-20 opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 ease-out">
                      <div
                        className="h-full transition-all duration-300"
                        style={{
                          width: `${Math.min(100, Math.max(10, progressPct))}%`,
                          backgroundColor: 'var(--theme-accent, #FFC900)',
                        }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </ContentCarousel>
        );
      }

      case 'recentlyPlayed': {
        const tracks = (homeData?.recentlyPlayed || []).slice(0, limit);
        if (!user || tracks.length === 0) return null;

        return (
          <ContentCarousel
            key={section._id || `recent-${idx}`}
            title={heading || 'Recently Played'}
            subtitle="Jump back into tracks you listened to recently"
            viewAllLink="/music"
          >
            {tracks.map((song) => (
              <SongCard key={song._id} song={song} playlistContext={tracks} />
            ))}
          </ContentCarousel>
        );
      }

      case 'movies': {
        const movies = (homeData?.trendingMovies || []).slice(0, limit);
        if (movies.length === 0) return null;
        return (
          <ContentCarousel
            key={section._id || `movies-${idx}`}
            title={heading || 'Trending Movies'}
            subtitle="Blockbusters and cinematic experiences capturing audiences worldwide"
            viewAllLink="/movies"
          >
            {movies.map((movie) => (
              <MovieCard key={movie._id} movie={movie} />
            ))}
          </ContentCarousel>
        );
      }

      case 'anime': {
        const animes = (homeData?.trendingAnime || []).slice(0, limit);
        if (animes.length === 0) return null;
        return (
          <ContentCarousel
            key={section._id || `anime-${idx}`}
            title={heading || 'Trending Anime'}
            subtitle="Epic battles, dark mysteries, and beloved serialized Japanese animation"
            viewAllLink="/anime"
          >
            {animes.map((anime) => (
              <AnimeCard key={anime._id} anime={anime} />
            ))}
          </ContentCarousel>
        );
      }

      case 'music': {
        const songs = (homeData?.popularMusic || []).slice(0, limit);
        if (songs.length === 0) return null;
        return (
          <ContentCarousel
            key={section._id || `music-${idx}`}
            title={heading || 'Popular Music'}
            subtitle="Chart-topping tracks and audiophile sound across global genres"
            viewAllLink="/music"
          >
            {songs.map((song) => (
              <SongCard key={song._id} song={song} playlistContext={songs} />
            ))}
          </ContentCarousel>
        );
      }

      case 'games': {
        const games = (homeData?.popularGames || []).slice(0, limit);
        if (games.length === 0) return null;
        return (
          <ContentCarousel
            key={section._id || `games-${idx}`}
            title={heading || 'Popular Games'}
            subtitle="Instant playable arcade web titles and critically acclaimed launch portals"
            viewAllLink="/games"
          >
            {games.map((game) => (
              <GameCard
                key={game._id}
                game={game}
                onPlayLaunch={(g) => setActiveGame(g)}
              />
            ))}
          </ContentCarousel>
        );
      }

      case 'recommended': {
        const rec = homeData?.recommended;
        if (!rec) return null;
        const blended = [
          ...(rec.movies || []).slice(0, 2).map((item) => ({ kind: 'movie', item })),
          ...(rec.anime || []).slice(0, 2).map((item) => ({ kind: 'anime', item })),
          ...(rec.music || []).slice(0, 2).map((item) => ({ kind: 'song', item })),
          ...(rec.games || []).slice(0, 2).map((item) => ({ kind: 'game', item })),
        ].slice(0, limit);

        if (blended.length === 0) return null;

        return (
          <div key={section._id || `recommended-${idx}`} className="pt-6 border-t border-white/10">
            <div className="mb-6 px-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-semibold text-white/75 mb-2">
                <Sparkles className="w-3.5 h-3.5" style={{ color: 'var(--theme-accent, #FFC900)' }} />
                <span>Transparent Rule-Based Discovery</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                {heading || 'Recommended For You'}
              </h2>
              <p className="text-xs sm:text-sm text-white/60 mt-1">
                Curated blend of top-rated entertainment selected from highest critical consensus across all four sectors.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4 items-start px-2">
              {blended.map(({ kind, item }) => {
                if (kind === 'movie') return <MovieCard key={`rec-m-${item._id}`} movie={item} className="w-full" />;
                if (kind === 'anime') return <AnimeCard key={`rec-a-${item._id}`} anime={item} className="w-full" />;
                if (kind === 'song') return <SongCard key={`rec-s-${item._id}`} song={item} playlistContext={rec.music || []} className="w-full" />;
                return (
                  <GameCard
                    key={`rec-g-${item._id}`}
                    game={item}
                    onPlayLaunch={(g) => setActiveGame(g)}
                    className="w-full"
                  />
                );
              })}
            </div>
          </div>
        );
      }

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen pb-32 w-full">
      {/* SECTION 1: CINEMATIC HERO BANNER */}
      {showHero && currentBanner && (
        <section
          onMouseEnter={() => setIsBannerPaused(true)}
          onMouseLeave={() => setIsBannerPaused(false)}
          className="relative w-full h-[58vh] sm:h-[65vh] min-h-[460px] max-h-[660px] overflow-hidden flex items-center"
          style={{ backgroundColor: 'var(--theme-bg, #08090B)' }}
        >
          {/* Quick Admin Floating Control Pill */}
          {isAdmin && (
            <Link
              to="/admin/homepage"
              className="absolute top-5 right-5 sm:right-10 z-30 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/70 hover:bg-black/90 text-[#FFC900] hover:text-white border border-[#FFC900]/40 text-xs font-bold backdrop-blur-xl shadow-[0_4px_20px_rgba(0,0,0,0.8)] transition-all active:scale-95 group cursor-pointer"
              title="Open Homepage & Hero Banner Manager in Admin Portal"
            >
              <Sliders className="w-3.5 h-3.5 text-[#FFC900] group-hover:rotate-45 transition-transform" />
              <span>Admin Banner Controls</span>
            </Link>
          )}

          {/* Ambient Glowing Backdrop */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#08090B] via-[#1c1602] to-[#08090B] overflow-hidden">
            <div className="absolute w-[600px] h-[600px] rounded-full blur-3xl opacity-30 -top-32 -left-20" style={{ backgroundColor: 'var(--theme-accent, #FFC900)' }} />
            <div className="absolute w-[500px] h-[500px] rounded-full blur-3xl opacity-20 -bottom-32 right-10" style={{ backgroundColor: 'var(--theme-accent, #FFC900)' }} />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,201,0,0.08)_1px,transparent_1px)] bg-[size:24px_24px] opacity-60" />
          </div>

          {/* Backdrop Image with gradient overlay */}
          {currentBanner?.backdropUrl && (
            <div className="absolute inset-0">
              <img
                src={currentBanner.backdropUrl}
                alt={currentBanner?.title || 'Featured'}
                referrerPolicy="no-referrer"
                onError={(e) => { e.currentTarget.style.display = 'none'; }}
                className="w-full h-full object-cover object-center transition-all duration-1000 scale-100"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#08090B] via-[#08090B]/60 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#08090B] via-[#08090B]/40 to-transparent" />
            </div>
          )}

          {/* Prev / Next Carousel Controls */}
          {banners.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => setActiveBannerIdx((prev) => (prev - 1 + banners.length) % banners.length)}
                aria-label="Previous banner"
                className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-full liquid-glass text-white/80 hover:text-white hover:bg-white/15 transition-all cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => setActiveBannerIdx((prev) => (prev + 1) % banners.length)}
                aria-label="Next banner"
                className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 z-20 p-2.5 rounded-full liquid-glass text-white/80 hover:text-white hover:bg-white/15 transition-all cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          {/* Hero Content */}
          <div className="relative w-full px-4 sm:px-8 lg:px-12 xl:px-16 flex flex-col justify-center pt-8 pb-4 z-10">
            <div className="max-w-3xl space-y-4">
              <div
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full liquid-glass border text-xs font-bold tracking-wider uppercase shadow-glow-gold"
                style={{ borderColor: 'var(--theme-accent, #FFC900)', color: 'var(--theme-accent, #FFC900)' }}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>{currentBanner?.tag || 'FEATURED PREMIERE'}</span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-[#F5F3EF] leading-tight drop-shadow-md">
                {currentBanner?.title}
              </h1>

              <p className="text-sm sm:text-base text-[#F5F3EF]/80 line-clamp-3 max-w-2xl font-normal leading-relaxed drop-shadow">
                {currentBanner?.subtitle}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    if (currentBanner?.videoUrl) {
                      setActiveMedia({
                        title: currentBanner?.title,
                        subtitle: currentBanner?.subtitle,
                        videoUrl: currentBanner.videoUrl,
                      });
                    } else if (currentBanner?.ctaLink) {
                      if (currentBanner.ctaLink.startsWith('http')) {
                        window.open(currentBanner.ctaLink, '_blank', 'noopener,noreferrer');
                      } else {
                        navigate(currentBanner.ctaLink);
                      }
                    } else {
                      navigate('/movies');
                    }
                  }}
                  style={{ backgroundColor: 'var(--theme-accent, #FFC900)' }}
                  className="px-6 py-3.5 rounded-2xl text-[#08090B] font-extrabold text-sm sm:text-base flex items-center gap-2 shadow-glow-gold hover:brightness-110 hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer"
                >
                  <Play className="w-5 h-5 fill-current" />
                  <span>{currentBanner?.ctaText || 'Watch Now'}</span>
                </button>

                <Link
                  to={currentBanner?.secondaryLink || currentBanner?.ctaLink || '/movies'}
                  className="px-6 py-3.5 rounded-2xl liquid-glass text-white font-bold text-sm sm:text-base flex items-center gap-2 hover:bg-white/10 active:scale-95 transition-all"
                >
                  <Info className="w-5 h-5" />
                  <span>{currentBanner?.secondaryText || 'More Details'}</span>
                </Link>
              </div>
            </div>

            {banners.length > 1 && (
              <div className="flex items-center gap-2 mt-6">
                {banners.map((b, i) => (
                  <button
                    key={b._id || i}
                    type="button"
                    onClick={() => setActiveBannerIdx(i)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      i === activeBannerIdx ? 'w-8' : 'w-2 bg-white/30 hover:bg-white/60'
                    }`}
                    style={i === activeBannerIdx ? { backgroundColor: 'var(--theme-accent, #FFC900)' } : undefined}
                    aria-label={`Slide ${i + 1}`}
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      {/* MAIN CONTAINER FOR CAROUSELS & SECTIONS */}
      <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 space-y-12 mt-4 relative z-20">
        {activeSections.map((section, idx) => renderSection(section, idx))}
      </div>

      {/* Video Player Modal */}
      <MediaPlayer
        isOpen={!!activeMedia}
        onClose={() => setActiveMedia(null)}
        title={activeMedia?.title}
        subtitle={activeMedia?.subtitle}
        videoUrl={activeMedia?.videoUrl}
        itemType={activeMedia?.itemType}
        itemId={activeMedia?.itemId}
      />

      {/* Playable Game Modal */}
      <PlayableGameModal
        isOpen={!!activeGame}
        onClose={() => setActiveGame(null)}
        game={activeGame}
      />
    </div>
  );
};

export default HomePage;
