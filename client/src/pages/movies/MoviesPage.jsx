import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Film, Play, Star, Sparkles, Filter, Search, Info } from 'lucide-react';
import API from '../../services/api';
import MovieCard from '../../components/cards/MovieCard';
import CategoryFilter from '../../components/common/CategoryFilter';
import ContentCarousel from '../../components/common/ContentCarousel';
import MediaPlayer from '../../components/players/MediaPlayer';
import { CardSkeleton, BannerSkeleton } from '../../components/common/LoadingSkeleton';

const MOVIE_GENRES = [
  'Action', 'Adventure', 'Comedy', 'Crime', 'Drama',
  'Fantasy', 'Horror', 'Romance', 'Science Fiction',
  'Thriller', 'Animation', 'Documentary'
];

const MoviesPage = () => {
  const [movies, setMovies] = useState([]);
  const [trendingMovies, setTrendingMovies] = useState([]);
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('trending');
  const [loading, setLoading] = useState(true);
  const [activePlayer, setActivePlayer] = useState(null);

  useEffect(() => {
    fetchMovies();
  }, [selectedGenre, sort]);

  const fetchMovies = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (selectedGenre !== 'All') params.append('genre', selectedGenre);
      if (sort) params.append('sort', sort);
      if (search) params.append('search', search);

      const res = await API.get(`/movies?${params.toString()}`);
      if (res.data.success) {
        setMovies(res.data.data);
        if (trendingMovies.length === 0) {
          setTrendingMovies(res.data.data.slice(0, 8));
        }
      }
    } catch (err) {
      console.error('[Movies Fetch Error]', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchMovies();
  };

  const featuredMovie = trendingMovies[0] || movies[0];

  return (
    <div className="min-h-screen pb-32">
      {/* CINEMATIC HERO BANNER (Deep Navy & Indigo #6366F1) */}
      {featuredMovie && (
        <section className="relative w-full h-[56vh] sm:h-[64vh] min-h-[460px] max-h-[660px] overflow-hidden flex items-center bg-[#0C0E1A]">
          {/* Ambient Glowing Fallback */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#0C0E1A] via-[#12102e] to-[#0C0E1A] overflow-hidden">
            <div className="absolute w-[600px] h-[600px] rounded-full blur-3xl opacity-30 bg-[#6366F1] -top-32 -left-20" />
            <div className="absolute w-[500px] h-[500px] rounded-full blur-3xl opacity-20 bg-[#6366F1] -bottom-32 right-10" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(99,102,241,0.08)_1px,transparent_1px)] bg-[size:24px_24px] opacity-60" />
          </div>

          {featuredMovie.backdropUrl && (
            <div className="absolute inset-0">
              <img
                src={featuredMovie.backdropUrl}
                alt={featuredMovie.title}
                onError={(e) => { e.currentTarget.style.display = 'none'; }}
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0C0E1A] via-[#0C0E1A]/60 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0C0E1A] via-[#0C0E1A]/50 to-transparent" />
            </div>
          )}

          <div className="relative w-full px-4 sm:px-8 lg:px-12 xl:px-16 flex flex-col justify-center pt-8 pb-4 z-10">
            <div className="max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full liquid-glass border border-[#6366F1]/40 text-[#6366F1] text-xs font-bold tracking-wider uppercase">
                <Film className="w-3.5 h-3.5" />
                <span>CINEMATIC PREMIERE</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight drop-shadow-md">
                {featuredMovie.title}
              </h1>

              <div className="flex items-center gap-3 text-xs sm:text-sm text-white/60">
                <span className="flex items-center gap-1 font-bold text-amber-400">
                  <Star className="w-4 h-4 fill-amber-400" />
                  {featuredMovie.rating}
                </span>
                <span>•</span>
                <span>{featuredMovie.releaseYear}</span>
                <span>•</span>
                <span>{featuredMovie.duration}</span>
                <span>•</span>
                <span>{featuredMovie.genres?.join(', ')}</span>
              </div>

              <p className="text-xs sm:text-sm text-white/60 line-clamp-3 max-w-xl leading-relaxed">
                {featuredMovie.description}
              </p>

              <div className="flex items-center gap-3 pt-2">
                {Boolean((featuredMovie.videoUrl && featuredMovie.videoUrl.trim()) || (featuredMovie.downloadUrl && featuredMovie.downloadUrl.trim())) && (
                  <button
                    onClick={() => setActivePlayer({
                      ...featuredMovie,
                      videoUrl: featuredMovie.videoUrl || featuredMovie.downloadUrl
                    })}
                    className="px-6 py-3 rounded-2xl bg-[#6366F1] text-white font-extrabold text-sm sm:text-base flex items-center gap-2 hover:bg-[#7577F5] transition-all shadow-lg active:scale-95 cursor-pointer"
                  >
                    <Play className="w-5 h-5 fill-white" />
                    <span>Watch Movie</span>
                  </button>
                )}
                <Link
                  to={`/movies/${featuredMovie._id}`}
                  className="px-6 py-3 rounded-2xl liquid-glass text-white font-bold text-sm sm:text-base flex items-center gap-2 hover:bg-white/10 transition-all active:scale-95 border border-white/15"
                >
                  <Info className="w-4 h-4" />
                  <span>View Details</span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* FILTER & DISCOVERY BAR (Full Browser Width) */}
      <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 space-y-8 mt-6">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
          <CategoryFilter
            categories={MOVIE_GENRES}
            selectedCategory={selectedGenre}
            onSelectCategory={setSelectedGenre}
          />

          <div className="flex items-center gap-3">
            <form onSubmit={handleSearchSubmit} className="relative flex-1 sm:w-48">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
              <input
                type="text"
                placeholder="Search movies..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-3 py-1.5 rounded-xl liquid-glass text-xs text-white placeholder-white/40 focus:outline-none focus:ring-1 focus:ring-[#D21319]"
              />
            </form>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="px-3 py-1.5 rounded-xl liquid-glass text-xs text-white bg-transparent border border-white/10 focus:outline-none"
            >
              <option value="trending" className="bg-[#1B1E4A]">Trending</option>
              <option value="rating" className="bg-[#1B1E4A]">Top Rated</option>
              <option value="year" className="bg-[#1B1E4A]">New Releases</option>
              <option value="title" className="bg-[#1B1E4A]">Alphabetical</option>
            </select>
          </div>
        </div>

        {/* TRENDING MOVIES CAROUSEL */}
        {trendingMovies.length > 0 && selectedGenre === 'All' && !search && (
          <ContentCarousel
            title="Featured & Trending"
            subtitle="Most watched cinematic releases this week"
          >
            {trendingMovies.map((movie) => (
              <MovieCard key={movie._id} movie={movie} />
            ))}
          </ContentCarousel>
        )}

        {/* ALL MOVIES GRID */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl sm:text-2xl font-bold text-white">
              {selectedGenre === 'All' ? 'Explore All Movies' : `${selectedGenre} Movies`}
            </h2>
            <span className="text-xs text-[#AFAEA2]">
              Showing {movies.length} titles
            </span>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {Array(6).fill(0).map((_, i) => <CardSkeleton key={i} />)}
            </div>
          ) : movies.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {movies.map((movie) => (
                <MovieCard key={movie._id} movie={movie} className="w-full" />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 liquid-glass rounded-3xl border border-white/10">
              <Film className="w-12 h-12 text-[#AFAEA2] mx-auto mb-3" />
              <p className="text-base font-bold text-white">No Movies Found</p>
              <p className="text-xs text-[#AFAEA2] mt-1">Try selecting another genre or search term.</p>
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
          subtitle={`${activePlayer.releaseYear} • ${activePlayer.genres?.join(', ')}`}
          videoUrl={activePlayer.videoUrl}
          itemType="movie"
          itemId={activePlayer._id}
        />
      )}
    </div>
  );
};

export default MoviesPage;
