import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Gamepad2, Bookmark, ExternalLink } from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import SafeImage from '../common/SafeImage';

const GameCard = ({ game, onPlayLaunch, className = '' }) => {
  const { isSaved, toggleSave } = useLibrary();
  const saved = isSaved('game', game._id);

  const handleSaveClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleSave('game', game);
  };

  const handleActionClick = (e) => {
    if (onPlayLaunch) {
      e.preventDefault();
      onPlayLaunch(game);
    }
  };

  return (
    <div className={`group relative flex-shrink-0 w-52 sm:w-60 rounded-2xl liquid-glass overflow-hidden transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl border border-white/10 hover:border-[#22D3EE]/60 ${className}`}>
      {/* Thumbnail */}
      <Link to={`/games/${game._id}`} className="block relative aspect-video w-full overflow-hidden bg-[#080F0A]">
        <SafeImage
          src={game.thumbnail}
          alt={game.title}
          type="game"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Hover Overlay */}
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-2 p-2">
          <button
            onClick={handleActionClick}
            className="px-3 py-1.5 rounded-xl bg-[#22D3EE] text-[#080F0A] text-xs font-bold flex items-center gap-1.5 shadow-lg hover:bg-[#45DCF2] transition-transform transform scale-90 group-hover:scale-100"
          >
            {game.isEmbedded ? (
              <>
                <Gamepad2 className="w-3.5 h-3.5" />
                <span>Play Game</span>
              </>
            ) : (
              <>
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Launch</span>
              </>
            )}
          </button>
        </div>

        {/* Badges */}
        <div className="absolute top-2.5 inset-x-2.5 flex items-center justify-between pointer-events-none">
          <div className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-black/70 backdrop-blur-md text-[11px] font-bold text-amber-400 border border-white/10">
            <Star className="w-3 h-3 fill-amber-400" />
            <span>{game.rating ? game.rating.toFixed(1) : '9.0'}</span>
          </div>

          <button
            onClick={handleSaveClick}
            className={`p-1.5 rounded-md backdrop-blur-md transition-colors pointer-events-auto ${
              saved
                ? 'bg-[#22D3EE] text-[#080F0A]'
                : 'bg-black/70 text-white/70 hover:text-white hover:bg-black/90'
            }`}
            title={saved ? 'Remove from My Games' : 'Save to Library'}
          >
            <Bookmark className={`w-3.5 h-3.5 ${saved ? 'fill-[#080F0A]' : ''}`} />
          </button>
        </div>

        {/* Embedded playable badge */}
        {game.isEmbedded && (
          <span className="absolute bottom-2 left-2 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/90 text-black shadow-sm">
            Instant Play
          </span>
        )}
      </Link>

      {/* Info Content */}
      <div className="p-3.5">
        <div className="flex items-center justify-between text-[11px] text-white/40 mb-1">
          <span className="uppercase tracking-wider font-semibold text-[#22D3EE]">{game.genre}</span>
          <span>{game.releaseYear}</span>
        </div>

        <Link to={`/games/${game._id}`}>
          <h3 className="text-sm font-bold text-white truncate hover:text-[#22D3EE] transition-colors" title={game.title}>
            {game.title}
          </h3>
        </Link>

        <p className="text-xs text-white/50 line-clamp-2 mt-1 min-h-[2rem]">
          {game.description}
        </p>

        {/* Platforms */}
        <div className="flex items-center gap-1.5 mt-2.5 pt-2 border-t border-white/5 overflow-hidden">
          {game.platform?.slice(0, 3).map((plat) => (
            <span key={plat} className="text-[10px] px-2 py-0.5 rounded bg-white/5 text-white/60">
              {plat}
            </span>
          ))}
          {game.platform?.length > 3 && (
            <span className="text-[10px] text-white/40">+{game.platform.length - 3}</span>
          )}
        </div>
      </div>
    </div>
  );
};

export default GameCard;
