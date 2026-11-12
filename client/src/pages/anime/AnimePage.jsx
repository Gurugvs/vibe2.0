import React, { useState, useEffect } from 'react';
import { Tv, Play, Star, Sparkles, Filter, Search } from 'lucide-react';
import API from '../../services/api';
import AnimeCard from '../../components/cards/AnimeCard';
import CategoryFilter from '../../components/common/CategoryFilter';
import ContentCarousel from '../../components/common/ContentCarousel';
import MediaPlayer from '../../components/players/MediaPlayer';
import { CardSkeleton } from '../../components/common/LoadingSkeleton';

const ANIME_GENRES = [
  'Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy',
  'Romance', 'Sci-Fi', 'Slice of Life', 'Horror',
  'Mystery', 'Sports', 'Supernatural'
];

const AnimePage = () => {
  const [animes, setAnimes] = useState([]);
  const [trendingAnime, setTrendingAnime] = useState([]);
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('trending');
  const [loading, setLoading] = useState(true);
  const [activePlayer, setActivePlayer] = useState(null);

  useEffect(() => {
    fetchAnime();
  }, [selectedGenre, statusFilter, sort]);

  const fetchAnime = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (selectedGenre !== 'All') params.append('genre', selectedGenre);
      if (statusFilter !== 'All') params.append('status', statusFilter);
      if (sort) params.append('sort', sort);
      if (search) params.append('search', search);

      const res = await API.get(`/anime?${params.toString()}`);
      if (res.data.success) {
        setAnimes(res.data.data);
        if (trendingAnime.length === 0) {
          setTrendingAnime(res.data.data.slice(0, 8));
        }
      }
    } catch (err) {
      console.error('[Anime Fetch Error]', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchAnime();
  };

  const featuredAnime = trendingAnime[0] || animes[0];

  return (
    <div className="min-h-screen pb-32">
      {/* ANIME HERO BANNER (Obsidian Black & Laser Crimson #D41514) */}
      {featuredAnime && (
        <section className="relative w-full h-[56vh] sm:h-[64vh] min-h-[460px] max-h-[660px] overflow-hidden flex items-center bg-[#080808]">
          {/* Ambient Glowing Fallback */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#080808] via-[#1a0505] to-[#080808] overflow-hidden">
            <div className="absolute w-[600px] h-[600px] rounded-full blur-3xl opacity-35 bg-[#D41514] -top-32 -left-20" />
            <div className="absolute w-[500px] h-[500px] rounded-full blur-3xl opacity-20 bg-[#D41514] -bottom-32 right-10" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(212,21,20,0.08)_1px,transparent_1px)] bg-[size:24px_24px] opacity-60" />
          </div>

          {featuredAnime.backdropUrl && (
            <div className="absolute inset-0">
              <img
                src={featuredAnime.backdropUrl}
                alt={featuredAnime.title}
                onError={(e) => { e.currentTarget.style.display = 'none'; }}
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-[#080808]/70 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#080808] via-[#080808]/60 to-transparent" />
            </div>
          )}

          <div className="relative w-full px-4 sm:px-8 lg:px-12 xl:px-16 flex flex-col justify-center pt-8 pb-4 z-10">
            <div className="max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full liquid-glass border border-[#D41514]/40 text-[#D41514] text-xs font-bold tracking-wider uppercase shadow-glow-crimson">
                <Tv className="w-3.5 h-3.5" />
                <span>CRIMSON ANIME REALM</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight drop-shadow-md">
                {featuredAnime.title}
              </h1>

              {featuredAnime.altTitle && (
                <p className="text-sm text-[#CDCBCA]/70 font-mono">
                  {featuredAnime.altTitle}
                </p>
              )}

              <div className="flex items-center gap-3 text-xs sm:text-sm text-[#CDCBCA]">
                <span className="flex items-center gap-1 font-bold text-amber-400">
                  <Star className="w-4 h-4 fill-amber-400" />
                  {featuredAnime.rating}
                </span>
                <span>•</span>
                <span>{featuredAnime.releaseYear}</span>
                <span>•</span>
                <span className="text-[#D41514] font-semibold">{featuredAnime.status}</span>
                <span>•</span>
                <span>{featuredAnime.totalEpisodes} Episodes</span>
              </div>

              <p className="text-xs sm:text-sm text-[#CDCBCA] line-clamp-3 max-w-xl leading-relaxed">
                {featuredAnime.synopsis}
              </p>

              <div className="flex items-center gap-3 pt-2">
                <button
                  onClick={() => setActivePlayer(featuredAnime)}
                  className="px-6 py-3 rounded-2xl bg-[#D41514] text-white font-extrabold text-sm sm:text-base flex items-center gap-2 hover:bg-[#e6201f] transition-all shadow-glow-crimson active:scale-95"
                >
                  <Play className="w-5 h-5 fill-white" />
                  <span>Watch Series</span>
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* FILTER & DISCOVERY BAR (Full Browser Width) */}
      <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 space-y-8 mt-6">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
          <CategoryFilter
            categories={ANIME_GENRES}
            selectedCategory={selectedGenre}
            onSelectCategory={setSelectedGenre}
          />

          <div className="flex items-center gap-3">
            <form onSubmit={handleSearchSubmit} className="relative flex-1 sm:w-48">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
              <input
                type="text"
                placeholder="Search anime..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 rounded-xl liquid-glass text-xs text-white placeholder-white/40 focus:outline-none focus:ring-1 focus:ring-[#D41514]"
              />
            </form>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl liquid-glass text-xs text-white bg-transparent border border-white/10 focus:outline-none"
            >
              <option value="All" className="bg-[#080808]">All Status</option>
              <option value="Ongoing" className="bg-[#080808]">Ongoing</option>
              <option value="Completed" className="bg-[#080808]">Completed</option>
            </select>
          </div>
        </div>

        {/* TRENDING ANIME CAROUSEL */}
        {trendingAnime.length > 0 && selectedGenre === 'All' && !search && (
          <ContentCarousel
            title="Popular & Trending Anime"
            subtitle="Top streamed anime titles in Japan and internationally"
          >
            {trendingAnime.map((anime) => (
              <AnimeCard key={anime._id} anime={anime} />
            ))}
          </ContentCarousel>
        )}

        {/* ANIME GRID */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl sm:text-2xl font-bold text-white">
              {selectedGenre === 'All' ? 'Anime Catalog' : `${selectedGenre} Anime`}
            </h2>
            <span className="text-xs text-[#CDCBCA]">
              Showing {animes.length} titles
            </span>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {Array(6).fill(0).map((_, i) => <CardSkeleton key={i} />)}
            </div>
          ) : animes.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {animes.map((anime) => (
                <AnimeCard key={anime._id} anime={anime} className="w-full" />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 liquid-glass rounded-3xl border border-white/10">
              <Tv className="w-12 h-12 text-[#CDCBCA] mx-auto mb-3" />
              <p className="text-base font-bold text-white">No Anime Found</p>
              <p className="text-xs text-[#CDCBCA] mt-1">Try another category or search term.</p>
            </div>
          )}
        </div>
      </div>

      {/* Video Player Modal */}
      {activePlayer && (
        <MediaPlayer
          isOpen={!!activePlayer}
          onClose={() => setActivePlayer(null)}
          title={activePlayer.title}
          subtitle={`Episode 1 • ${activePlayer.genres?.join(', ')}`}
          videoUrl={activePlayer.seasons?.[0]?.episodes?.[0]?.videoUrl || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4'}
          itemType="anime"
          itemId={activePlayer._id}
        />
      )}
    </div>
  );
};

export default AnimePage;
