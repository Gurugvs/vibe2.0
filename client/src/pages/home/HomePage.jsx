import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Play, Info, Sparkles, ChevronRight, Bookmark, Sliders, ExternalLink } from 'lucide-react';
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
import PageLoader from '../../components/common/PageLoader';
import { BannerSkeleton } from '../../components/common/LoadingSkeleton';
import SafeImage from '../../components/common/SafeImage';

const HomePage = () => {
  const { user, isAdmin } = useAuth();
  const { continueWatching } = useLibrary();
  const { playTrack } = useMusicPlayer();
  const navigate = useNavigate();

  const [homeData, setHomeData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeBannerIdx, setActiveBannerIdx] = useState(0);

  // Player Modals
  const [activeMedia, setActiveMedia] = useState(null);
  const [activeGame, setActiveGame] = useState(null);

  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const res = await API.get('/home');
        if (res.data.success) {
          setHomeData(res.data.data);
        }
      } catch (err) {
        console.error('[Home Data Error]', err);
      } finally {
        setLoading(false);
      }
    };
    fetchHomeData();
  }, []);

  // Auto-rotate hero banners every 7s
  useEffect(() => {
    if (!homeData?.banners || homeData.banners.length <= 1) return;
    const timer = setInterval(() => {
      setActiveBannerIdx(prev => (prev + 1) % homeData.banners.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [homeData]);

  if (loading) {
    return (
      <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 py-8 min-h-[75vh] flex items-center justify-center">
        <PageLoader text="INITIALIZING VIBE ENTERTAINMENT MATRIX..." />
      </div>
    );
  }

  const banners = homeData?.banners || [];
  const currentBanner = banners[activeBannerIdx] || banners[0];

  return (
    <div className="min-h-screen pb-32 w-full">
      {/* SECTION 1: CINEMATIC HERO BANNER (Golden Theme Highlights) */}
      <section className="relative w-full h-[58vh] sm:h-[65vh] min-h-[460px] max-h-[660px] overflow-hidden flex items-center bg-[#08090B]">
        {/* Quick Admin Floating Control Pill */}
        {isAdmin && (
          <Link
            to="/admin/homepage"
            className="absolute top-5 right-5 sm:right-10 z-30 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/70 hover:bg-black/90 text-[#FFC900] hover:text-white border border-[#FFC900]/40 text-xs font-bold backdrop-blur-xl shadow-[0_4px_20px_rgba(0,0,0,0.8)] transition-all active:scale-95 group cursor-pointer"
            title="Open Homepage & Hero Banner Manager in Admin Portal"
          >
            <Sliders className="w-3.5 h-3.5 text-[#FFC900] group-hover:rotate-45 transition-transform" />
            <span>⚙️ Admin Banner Controls</span>
          </Link>
        )}

        {/* Ambient Glowing Backdrop (Ensures zero black void even when offline) */}
        <div className="absolute inset-0 bg-gradient-to-br from-[#08090B] via-[#1c1602] to-[#08090B] overflow-hidden">
          <div className="absolute w-[600px] h-[600px] rounded-full blur-3xl opacity-30 bg-[#FFC900] -top-32 -left-20" />
          <div className="absolute w-[500px] h-[500px] rounded-full blur-3xl opacity-20 bg-[#FFC900] -bottom-32 right-10" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,201,0,0.08)_1px,transparent_1px)] bg-[size:24px_24px] opacity-60" />
        </div>

        {/* Backdrop Image with gradient overlay */}
        {currentBanner?.backdropUrl && (
          <div className="absolute inset-0">
            <img
              src={currentBanner.backdropUrl}
              alt={currentBanner?.title || 'Featured'}
              onError={(e) => { e.currentTarget.style.display = 'none'; }}
              className="w-full h-full object-cover object-center transition-all duration-1000 scale-100 hover:scale-105"
            />
            {/* Multi-layered cinematic gradient blending with golden theme */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#08090B] via-[#08090B]/60 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#08090B] via-[#08090B]/40 to-transparent" />
          </div>
        )}

        {/* Hero Content (Positioned elegantly in view) */}
        <div className="relative w-full px-4 sm:px-8 lg:px-12 xl:px-16 flex flex-col justify-center pt-8 pb-4 z-10">
          <div className="max-w-3xl space-y-4">
            {/* Tag */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full liquid-glass border border-[#FFC900]/40 text-[#FFC900] text-xs font-bold tracking-wider uppercase shadow-glow-gold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{currentBanner?.tag || 'FEATURED PREMIERE'}</span>
            </div>

            {/* Dynamic Heading */}
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-[#F5F3EF] leading-tight drop-shadow-md">
              {currentBanner?.title}
            </h1>

            {/* Subtitle / Description / What's New */}
            <p className="text-sm sm:text-base text-[#F5F3EF]/80 line-clamp-3 max-w-2xl font-normal leading-relaxed drop-shadow">
              {currentBanner?.subtitle}
            </p>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={() => {
                  if (currentBanner?.videoUrl) {
                    setActiveMedia({
                      title: currentBanner?.title,
                      subtitle: currentBanner?.subtitle,
                      videoUrl: currentBanner.videoUrl
                    });
                  } else if (currentBanner?.ctaLink) {
                    if (currentBanner.ctaLink.startsWith('http')) {
                      window.open(currentBanner.ctaLink, '_blank');
                    } else {
                      navigate(currentBanner.ctaLink);
                    }
                  } else {
                    setActiveMedia({
                      title: currentBanner?.title,
                      subtitle: currentBanner?.subtitle,
                      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
                    });
                  }
                }}
                className="px-6 py-3.5 rounded-2xl bg-[#FFC900] text-[#08090B] font-extrabold text-sm sm:text-base flex items-center gap-2 shadow-glow-gold hover:bg-[#ffd429] hover:scale-105 active:scale-95 transition-all duration-200 cursor-pointer"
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

          {/* Banner Dots indicator */}
          {banners.length > 1 && (
            <div className="flex items-center gap-2 mt-6">
              {banners.map((b, i) => (
                <button
                  key={b._id || i}
                  onClick={() => setActiveBannerIdx(i)}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === activeBannerIdx ? 'w-8 bg-[#FFC900]' : 'w-2 bg-white/30 hover:bg-white/60'
                  }`}
                  aria-label={`Slide ${i + 1}`}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* MAIN CONTAINER FOR CAROUSELS & SECTIONS (Full Browser Width) */}
      <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 space-y-12 mt-4 relative z-20">

        {/* SECTION 6: CONTINUE WATCHING (Logged-in users: Movies, Anime & Music ONLY) */}
        {user && continueWatching && continueWatching.filter(item => item && (item.itemType === 'movie' || item.itemType === 'anime' || item.itemType === 'song') && item.content).length > 0 && (
          <ContentCarousel
            title="Continue Watching"
            subtitle="Pick up right where you left off"
          >
            {continueWatching
              .filter(item => item && (item.itemType === 'movie' || item.itemType === 'anime' || item.itemType === 'song') && item.content)
              .map((item) => {
                const progressPct = item.durationSeconds > 0 ? (item.progressSeconds / item.durationSeconds) * 100 : 35;
                const content = item.content;
                if (!content) return null;

                const isSong = item.itemType === 'song';

                return (
                  <div
                    key={item._id}
                    onClick={() => {
                      if (isSong) {
                        playTrack(content);
                      } else {
                        setActiveMedia({
                          title: content.title,
                          subtitle: item.itemType === 'anime' ? `Season ${item.seasonNumber} Ep ${item.episodeNumber}` : '',
                          videoUrl: content.videoUrl || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
                          itemType: item.itemType,
                          itemId: content._id
                        });
                      }
                    }}
                    className="group relative flex-shrink-0 w-60 rounded-2xl liquid-glass overflow-hidden cursor-pointer hover:-translate-y-1 transition-all border border-white/15"
                  >
                    <div className="relative aspect-video w-full overflow-hidden bg-black/40">
                      <SafeImage
                        src={content.backdropUrl || content.posterUrl || content.coverUrl || content.thumbnail}
                        alt={content.title}
                        type={item.itemType || 'default'}
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <div className="w-10 h-10 rounded-full bg-[#FFC900] text-black flex items-center justify-center shadow-lg">
                          <Play className="w-5 h-5 ml-0.5 fill-black" />
                        </div>
                      </div>
                    </div>
                    {/* Progress bar */}
                    <div className="w-full h-1 bg-white/15">
                      <div className="h-full bg-[#FFC900]" style={{ width: `${Math.min(100, Math.max(10, progressPct))}%` }} />
                    </div>
                    <div className="p-3">
                      <h4 className="text-xs sm:text-sm font-bold text-white truncate">{content.title}</h4>
                      <p className="text-[11px] text-white/50 capitalize">
                        {isSong ? `Music • ${content.artist || 'Track'}` : `${item.itemType} • Resume`}
                      </p>
                    </div>
                  </div>
                );
              })}
          </ContentCarousel>
        )}

        {/* SECTION 2: TRENDING MOVIES */}
        {homeData?.trendingMovies?.length > 0 && (
          <ContentCarousel
            title="Trending Movies"
            subtitle="Blockbusters and cinematic experiences capturing audiences worldwide"
            viewAllLink="/movies"
          >
            {homeData.trendingMovies.map((movie) => (
              <MovieCard key={movie._id} movie={movie} />
            ))}
          </ContentCarousel>
        )}

        {/* SECTION 3: TRENDING ANIME */}
        {homeData?.trendingAnime?.length > 0 && (
          <ContentCarousel
            title="Trending Anime"
            subtitle="Epic battles, dark mysteries, and beloved serialized Japanese animation"
            viewAllLink="/anime"
          >
            {homeData.trendingAnime.map((anime) => (
              <AnimeCard key={anime._id} anime={anime} />
            ))}
          </ContentCarousel>
        )}

        {/* SECTION 4: POPULAR MUSIC */}
        {homeData?.popularMusic?.length > 0 && (
          <ContentCarousel
            title="Popular Music"
            subtitle="Chart-topping tracks and audiophile sound across global genres"
            viewAllLink="/music"
          >
            {homeData.popularMusic.map((song) => (
              <SongCard key={song._id} song={song} playlistContext={homeData.popularMusic} />
            ))}
          </ContentCarousel>
        )}

        {/* SECTION 5: POPULAR GAMES */}
        {homeData?.popularGames?.length > 0 && (
          <ContentCarousel
            title="Popular Games"
            subtitle="Instant playable arcade web titles and critically acclaimed launch portals"
            viewAllLink="/games"
          >
            {homeData.popularGames.map((game) => (
              <GameCard
                key={game._id}
                game={game}
                onPlayLaunch={(g) => setActiveGame(g)}
              />
            ))}
          </ContentCarousel>
        )}

        {/* SECTION 8: RECOMMENDED FOR YOU (Transparent rule-based recommendations) */}
        {homeData?.recommended && (
          <div className="pt-6 border-t border-white/10">
            <div className="mb-6 px-2">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-semibold text-white/70 mb-2">
                <Sparkles className="w-3.5 h-3.5 text-[#FFC900]" />
                <span>Transparent Rule-Based Discovery</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                Recommended For You
              </h2>
              <p className="text-xs sm:text-sm text-white/50 mt-1">
                Curated blend of top-rated entertainment selected from highest critical consensus across all four sectors.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 px-2">
              {homeData.recommended.movies?.[0] && (
                <MovieCard movie={homeData.recommended.movies[0]} className="w-full" />
              )}
              {homeData.recommended.anime?.[0] && (
                <AnimeCard anime={homeData.recommended.anime[0]} className="w-full" />
              )}
              {homeData.recommended.music?.[0] && (
                <SongCard song={homeData.recommended.music[0]} className="w-full" />
              )}
              {homeData.recommended.games?.[0] && (
                <GameCard
                  game={homeData.recommended.games[0]}
                  onPlayLaunch={(g) => setActiveGame(g)}
                  className="w-full"
                />
              )}
            </div>
          </div>
        )}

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
