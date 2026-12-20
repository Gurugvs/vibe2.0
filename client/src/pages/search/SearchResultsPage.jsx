import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, Film, Tv, Music, Gamepad2, X } from 'lucide-react';
import API from '../../services/api';
import MovieCard from '../../components/cards/MovieCard';
import AnimeCard from '../../components/cards/AnimeCard';
import SongCard from '../../components/cards/SongCard';
import GameCard from '../../components/cards/GameCard';
import PageLoader from '../../components/common/PageLoader';
import { CardSkeleton } from '../../components/common/LoadingSkeleton';

const SearchResultsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get('q') || '';

  const [activeFilter, setActiveFilter] = useState('all');
  const [results, setResults] = useState({ movies: [], anime: [], music: [], games: [] });
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [searchInput, setSearchInput] = useState(query);

  useEffect(() => {
    setSearchInput(query);
    if (!query) {
      setResults({ movies: [], anime: [], music: [], games: [] });
      setTotalCount(0);
      setLoading(false);
      return;
    }

    const fetchResults = async () => {
      try {
        setLoading(true);
        const res = await API.get(`/search?q=${encodeURIComponent(query)}&category=${activeFilter}`);
        if (res.data.success) {
          setResults(res.data.data);
          setTotalCount(res.data.resultsCount);
        }
      } catch (err) {
        console.error('[Search Fetch Error]', err);
      } finally {
        setLoading(false);
      }
    };
    fetchResults();
  }, [query, activeFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchInput.trim()) {
      setSearchParams({ q: searchInput.trim() });
    }
  };

  return (
    <div className="min-h-screen pb-36 w-full px-4 sm:px-8 lg:px-12 xl:px-16 pt-24 sm:pt-28 space-y-8">
      {/* Search Header */}
      <div className="liquid-glass-elevated rounded-3xl p-6 sm:p-8 border border-white/15">
        <form onSubmit={handleSearchSubmit} className="relative max-w-2xl mx-auto">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-white/50" />
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search across Movies, Anime, Music, and Games..."
            className="w-full pl-12 pr-10 py-3.5 rounded-2xl liquid-glass text-base text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-amber-400"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => { setSearchInput(''); setSearchParams({}); }}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </form>

        <div className="flex items-center justify-center gap-2 mt-6 overflow-x-auto pb-1">
          {[
            { id: 'all', label: 'All Results' },
            { id: 'movies', label: `Movies (${results.movies?.length || 0})`, icon: Film },
            { id: 'anime', label: `Anime (${results.anime?.length || 0})`, icon: Tv },
            { id: 'music', label: `Music (${results.music?.length || 0})`, icon: Music },
            { id: 'games', label: `Games (${results.games?.length || 0})`, icon: Gamepad2 }
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveFilter(cat.id)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
                activeFilter === cat.id
                  ? 'bg-amber-400 text-black shadow-glow-gold'
                  : 'liquid-glass text-white/70 hover:text-white'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Query status */}
      <div className="flex items-center justify-between text-xs sm:text-sm text-white/60 px-2">
        <span>
          {query ? (
            <>Results for <strong className="text-white">"{query}"</strong> — {totalCount} items found</>
          ) : (
            'Type a search term above to explore VIBE.'
          )}
        </span>
      </div>

      {loading ? (
        <div className="py-8">
          <PageLoader text="SCANNING VIBE DATABASE..." minHeight="min-h-[40vh]" />
        </div>
      ) : totalCount > 0 ? (
        <div className="space-y-10">
          {/* Movies Results */}
          {(activeFilter === 'all' || activeFilter === 'movies') && results.movies?.length > 0 && (
            <section>
              <div className="flex items-center gap-2 mb-4 pb-2 border-b border-white/10">
                <Film className="w-5 h-5 text-[#6366F1]" />
                <h3 className="text-lg font-bold text-white">Movies ({results.movies.length})</h3>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {results.movies.map((m) => (
                  <MovieCard key={m._id} movie={m} className="w-full" />
                ))}
              </div>
            </section>
          )}

          {/* Anime Results */}
          {(activeFilter === 'all' || activeFilter === 'anime') && results.anime?.length > 0 && (
            <section>
              <div className="flex items-center gap-2 mb-4 pb-2 border-b border-white/10">
                <Tv className="w-5 h-5 text-[#F43F5E]" />
                <h3 className="text-lg font-bold text-white">Anime ({results.anime.length})</h3>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {results.anime.map((a) => (
                  <AnimeCard key={a._id} anime={a} className="w-full" />
                ))}
              </div>
            </section>
          )}

          {/* Music Results */}
          {(activeFilter === 'all' || activeFilter === 'music') && results.music?.length > 0 && (
            <section>
              <div className="flex items-center gap-2 mb-4 pb-2 border-b border-white/10">
                <Music className="w-5 h-5 text-[#A855F7]" />
                <h3 className="text-lg font-bold text-white">Music ({results.music.length})</h3>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {results.music.map((s) => (
                  <SongCard key={s._id} song={s} playlistContext={results.music} className="w-full" />
                ))}
              </div>
            </section>
          )}

          {/* Games Results */}
          {(activeFilter === 'all' || activeFilter === 'games') && results.games?.length > 0 && (
            <section>
              <div className="flex items-center gap-2 mb-4 pb-2 border-b border-white/10">
                <Gamepad2 className="w-5 h-5 text-[#22D3EE]" />
                <h3 className="text-lg font-bold text-white">Games ({results.games.length})</h3>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {results.games.map((g) => (
                  <GameCard key={g._id} game={g} className="w-full" />
                ))}
              </div>
            </section>
          )}
        </div>
      ) : query ? (
        <div className="text-center py-20 liquid-glass rounded-3xl border border-white/10">
          <Search className="w-12 h-12 text-white/30 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-white">No Results Found</h3>
          <p className="text-xs text-white/50 max-w-sm mx-auto mt-1">
            We couldn't find anything matching "{query}". Try checking your spelling or search another keyword.
          </p>
        </div>
      ) : null}
    </div>
  );
};

export default SearchResultsPage;
