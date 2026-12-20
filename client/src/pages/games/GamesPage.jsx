import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Gamepad2, Play, Star, Sparkles, Search, ExternalLink, ShieldCheck, Check, X } from 'lucide-react';
import API from '../../services/api';
import { useAuth } from '../../context/AuthContext';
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
  const { user } = useAuth();
  const isAdmin = ['admin', 'super_admin', 'content_manager', 'moderator'].includes(user?.role);

  const [games, setGames] = useState([]);
  const [trendingGames, setTrendingGames] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [activePlayableGame, setActivePlayableGame] = useState(null);
  const [isSpotlightPickerOpen, setIsSpotlightPickerOpen] = useState(false);
  const [updatingSpotlight, setUpdatingSpotlight] = useState(false);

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

  // Prioritize manually spotlighted game from database
  const featuredGame = games.find((g) => g.featured) || trendingGames.find((g) => g.featured) || trendingGames[0] || games[0];

  const handleSelectSpotlight = async (targetGame) => {
    try {
      setUpdatingSpotlight(true);
      const res = await API.put(`/games/${targetGame._id}/toggle-feature`);
      if (res.data.success) {
        // Update local list
        setGames((prev) =>
          prev.map((g) => ({
            ...g,
            featured: g._id === targetGame._id ? res.data.data.featured : false
          }))
        );
        setIsSpotlightPickerOpen(false);
      }
    } catch (err) {
      console.error('Failed to update spotlight', err);
      alert('Could not update spotlight game: ' + (err.response?.data?.message || err.message));
    } finally {
      setUpdatingSpotlight(false);
    }
  };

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
              <div className="flex flex-wrap items-center gap-2.5">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full liquid-glass border border-[#22D3EE]/40 text-[#22D3EE] text-xs font-bold tracking-wider uppercase shadow-xl">
                  <Gamepad2 className="w-3.5 h-3.5" />
                  <span>FEATURED GAME SPOTLIGHT</span>
                </div>

                {/* Admin Quick Spotlight Switcher (User Request 2) */}
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => setIsSpotlightPickerOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-400/20 hover:bg-amber-400/30 text-amber-400 border border-amber-400/40 text-xs font-bold transition-all shadow-[0_0_15px_rgba(251,191,36,0.25)] cursor-pointer"
                    title="Change Hero Banner Spotlight Game"
                  >
                    <Sparkles className="w-3.5 h-3.5 fill-amber-400" />
                    <span>Admin: Change Spotlight</span>
                  </button>
                )}
              </div>

              <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight drop-shadow-md">
                <Link to={`/games/${featuredGame._id}`} className="hover:text-[#22D3EE] transition-colors">
                  {featuredGame.title}
                </Link>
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

              <div className="pt-2 flex items-center gap-3">
                <Link
                  to={`/games/${featuredGame._id}`}
                  className="px-5 py-2.5 rounded-xl bg-[#22D3EE] hover:bg-[#38bdf8] text-[#080F0A] font-extrabold text-xs sm:text-sm shadow-[0_0_20px_rgba(34,211,238,0.4)] transition-all flex items-center gap-2"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Explore Game</span>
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
              className="w-full pl-9 pr-3 py-1.5 rounded-xl liquid-glass text-xs text-white placeholder-white/40 focus:outline-none focus:ring-1 focus:ring-[#22D3EE]"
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
            <div className="grid grid-cols-[repeat(auto-fill,190px)] justify-center sm:justify-start gap-4 sm:gap-5">
              {Array(6).fill(0).map((_, i) => <CardSkeleton key={i} />)}
            </div>
          ) : games.length > 0 ? (
            <div className="grid grid-cols-[repeat(auto-fill,190px)] justify-center sm:justify-start gap-4 sm:gap-5">
              {games.map((game) => (
                <GameCard
                  key={game._id}
                  game={game}
                  onPlayLaunch={(g) => setActivePlayableGame(g)}
                  className="w-[190px]"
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

      {/* Admin Spotlight Quick Picker Modal */}
      {isSpotlightPickerOpen && (
        <div
          onClick={() => setIsSpotlightPickerOpen(false)}
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl max-h-[85vh] rounded-3xl liquid-glass-elevated border border-amber-400/40 p-6 flex flex-col shadow-2xl bg-[#090d14]/95"
          >
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-400 fill-amber-400" />
                <h3 className="text-lg font-black text-white">Hero Spotlight Manager</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsSpotlightPickerOpen(false)}
                className="p-1.5 rounded-full hover:bg-white/10 text-white/60 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-white/60 my-3">
              Select any game to instantly pin it to the top Hero Banner on the Games page:
            </p>

            <div className="flex-1 overflow-y-auto space-y-2 pr-1 scrollbar-thin scrollbar-thumb-white/20">
              {games.map((g) => {
                const isCurrent = g._id === featuredGame?._id;
                return (
                  <div
                    key={g._id}
                    className={`flex items-center justify-between p-3 rounded-2xl border transition-all ${
                      isCurrent
                        ? 'border-amber-400 bg-amber-400/10 shadow-[0_0_15px_rgba(251,191,36,0.15)]'
                        : 'border-white/10 bg-white/[0.02] hover:bg-white/[0.05] hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={g.thumbnail}
                        alt={g.title}
                        className="w-14 h-9 object-cover rounded-lg bg-black/50 border border-white/10"
                      />
                      <div>
                        <h4 className="font-bold text-white text-sm line-clamp-1">{g.title}</h4>
                        <div className="flex items-center gap-2 text-[11px] text-white/50">
                          <span className="text-[#22D3EE] font-semibold">{g.genre}</span>
                          <span>•</span>
                          <span className="text-amber-400 font-bold">★ {g.rating}</span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={updatingSpotlight}
                      onClick={() => handleSelectSpotlight(g)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                        isCurrent
                          ? 'bg-amber-400 text-black shadow-lg cursor-default'
                          : 'bg-white/10 text-white hover:bg-amber-400 hover:text-black border border-white/10'
                      }`}
                    >
                      {isCurrent ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Active Spotlight</span>
                        </>
                      ) : (
                        <span>Set as Spotlight</span>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="pt-4 border-t border-white/10 flex justify-end">
              <button
                type="button"
                onClick={() => setIsSpotlightPickerOpen(false)}
                className="px-4 py-2 rounded-xl bg-white/10 text-xs font-bold text-white hover:bg-white/20"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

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
