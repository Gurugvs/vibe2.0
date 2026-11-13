import React, { useState, useEffect } from 'react';
import { Gamepad2, Play, Star, Sparkles, Search, ExternalLink } from 'lucide-react';
import API from '../../services/api';
import GameCard from '../../components/cards/GameCard';
import CategoryFilter from '../../components/common/CategoryFilter';
import ContentCarousel from '../../components/common/ContentCarousel';
import PlayableGameModal from '../../components/games/PlayableGameModal';
import { CardSkeleton } from '../../components/common/LoadingSkeleton';

const GAME_CATEGORIES = [
  'Action', 'Adventure', 'Arcade', 'Racing', 'Sports',
  'Strategy', 'Puzzle', 'Simulation', 'RPG', 'Multiplayer', 'Casual'
];

const GamesPage = () => {
  const [games, setGames] = useState([]);
  const [trendingGames, setTrendingGames] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [activePlayableGame, setActivePlayableGame] = useState(null);

  useEffect(() => {
    fetchGames();
  }, [selectedCategory]);

  const fetchGames = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (selectedCategory !== 'All') params.append('genre', selectedCategory);
      if (search) params.append('search', search);

      const res = await API.get(`/games?${params.toString()}`);
      if (res.data.success) {
        setGames(res.data.data);
        if (trendingGames.length === 0) {
          setTrendingGames(res.data.data.slice(0, 8));
        }
      }
    } catch (err) {
      console.error('[Games Fetch Error]', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchGames();
  };

  const featuredGame = trendingGames[0] || games[0];

  return (
    <div className="min-h-screen pb-32">
      {/* GAMES HERO BANNER (Forest Night #080F0A & Neon Cyan #22D3EE) */}
      {featuredGame && (
        <section className="relative w-full h-[56vh] sm:h-[64vh] min-h-[460px] max-h-[660px] overflow-hidden flex items-center bg-[#080F0A]">
          {/* Ambient Glowing Fallback */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#080F0A] via-[#071410] to-[#080F0A] overflow-hidden">
            <div className="absolute w-[600px] h-[600px] rounded-full blur-3xl opacity-30 bg-[#22D3EE] -top-32 -left-20" />
            <div className="absolute w-[500px] h-[500px] rounded-full blur-3xl opacity-20 bg-[#22D3EE] -bottom-32 right-10" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(34,211,238,0.08)_1px,transparent_1px)] bg-[size:24px_24px] opacity-60" />
          </div>

          {featuredGame.banner && (
            <div className="absolute inset-0">
              <img
                src={featuredGame.banner}
                alt={featuredGame.title}
                onError={(e) => { e.currentTarget.style.display = 'none'; }}
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#080F0A] via-[#080F0A]/80 to-transparent" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#080F0A] via-[#080F0A]/70 to-transparent" />
            </div>
          )}

          <div className="relative w-full px-4 sm:px-8 lg:px-12 xl:px-16 flex flex-col justify-center pt-8 pb-4 z-10">
            <div className="max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full liquid-glass border border-[#22D3EE]/40 text-[#22D3EE] text-xs font-bold tracking-wider uppercase shadow-xl">
                <Gamepad2 className="w-3.5 h-3.5" />
                <span>FEATURED GAME SPOTLIGHT</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight drop-shadow-md">
                {featuredGame.title}
              </h1>

              <div className="flex items-center gap-3 text-xs sm:text-sm text-white/70">
                <span className="flex items-center gap-1 font-bold text-amber-400">
                  <Star className="w-4 h-4 fill-amber-400" />
                  {featuredGame.rating}
                </span>
                <span>•</span>
                <span className="font-semibold text-[#22D3EE]">{featuredGame.genre}</span>
                <span>•</span>
                <span>{featuredGame.platform?.join(', ')}</span>
              </div>

              <p className="text-xs sm:text-sm text-white/60 line-clamp-3 max-w-xl leading-relaxed">
                {featuredGame.description}
              </p>

              <div className="flex items-center gap-3 pt-2">
                <button
                  onClick={() => setActivePlayableGame(featuredGame)}
                  className="px-6 py-3 rounded-2xl bg-[#22D3EE] text-[#080F0A] font-extrabold text-sm sm:text-base flex items-center gap-2 hover:bg-[#45DCF2] transition-all shadow-xl active:scale-95"
                >
                  {featuredGame.isEmbedded ? (
                    <>
                      <Gamepad2 className="w-5 h-5" />
                      <span>Instant Play</span>
                    </>
                  ) : (
                    <>
                      <ExternalLink className="w-5 h-5" />
                      <span>Launch Official Game</span>
                    </>
                  )}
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
            categories={GAME_CATEGORIES}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
          />

          <form onSubmit={handleSearchSubmit} className="relative sm:w-56">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
            <input
              type="text"
              placeholder="Search games..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 rounded-xl liquid-glass text-xs text-white placeholder-white/40 focus:outline-none focus:ring-1 focus:ring-[#A31C1B]"
            />
          </form>
        </div>

        {/* TRENDING GAMES CAROUSEL */}
        {trendingGames.length > 0 && selectedCategory === 'All' && !search && (
          <ContentCarousel
            title="Trending & Popular Games"
            subtitle="Most played titles across web and gaming platforms"
          >
            {trendingGames.map((game) => (
              <GameCard
                key={game._id}
                game={game}
                onPlayLaunch={(g) => setActivePlayableGame(g)}
              />
            ))}
          </ContentCarousel>
        )}

        {/* GAMES GRID */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl sm:text-2xl font-bold text-white">
              {selectedCategory === 'All' ? 'Game Library' : `${selectedCategory} Games`}
            </h2>
            <span className="text-xs text-white/50">
              Showing {games.length} titles
            </span>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {Array(6).fill(0).map((_, i) => <CardSkeleton key={i} />)}
            </div>
          ) : games.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {games.map((game) => (
                <GameCard
                  key={game._id}
                  game={game}
                  onPlayLaunch={(g) => setActivePlayableGame(g)}
                  className="w-full"
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 liquid-glass rounded-3xl border border-white/10">
              <Gamepad2 className="w-12 h-12 text-white/40 mx-auto mb-3" />
              <p className="text-base font-bold text-white">No Games Found</p>
              <p className="text-xs text-white/50 mt-1">Try another category or search query.</p>
            </div>
          )}
        </div>
      </div>

      {/* Playable Game Modal */}
      <PlayableGameModal
        isOpen={!!activePlayableGame}
        onClose={() => setActivePlayableGame(null)}
        game={activePlayableGame}
      />
    </div>
  );
};

export default GamesPage;
