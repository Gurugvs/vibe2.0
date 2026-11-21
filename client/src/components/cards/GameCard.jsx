import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Bookmark, Gamepad2, Play } from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import SafeImage from '../common/SafeImage';

const GameCard = ({ game, className = '', onPlayLaunch = null }) => {
  const { isSaved, toggleSave } = useLibrary();
  const saved = isSaved('game', game._id);

  const handleSaveClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleSave('game', game);
  };

  const handlePlayClick = (e) => {
    if (onPlayLaunch) {
      e.preventDefault();
      e.stopPropagation();
      onPlayLaunch(game);
    }
  };

  const isCustomWidth = className?.includes('w-');
  const widthClasses = isCustomWidth ? '' : 'flex-shrink-0 w-48 sm:w-56 md:w-64';

  return (
    <div
      className={`group relative rounded-2xl bg-[#0b1017] overflow-hidden transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_16px_36px_rgba(34,211,238,0.25)] border border-white/[0.08] hover:border-[#22D3EE]/50 ${widthClasses} ${className}`}
    >
      {/* Full-Bleed Poster Container (2:3 aspect ratio) */}
      <Link
        to={`/games/${game._id}`}
        className="block relative aspect-[2/3] w-full overflow-hidden bg-[#080F0A]"
      >
        {/* Ambient Blurred Backdrop for Full Cover Depth */}
        <img
          src={game.thumbnail}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-cover blur-xl opacity-35 scale-110 pointer-events-none"
        />
        <SafeImage
          src={game.thumbnail}
          alt={game.title}
          type="game"
          fit="contain"
          className="relative z-10 w-full h-full object-contain p-1 transition-transform duration-500 ease-out group-hover:scale-105"
        />

        {/* Sleek Cinematic Gradient Vignette Overlay on Hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#080F0A] via-[#080F0A]/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3.5 z-10">
          <div className="transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300 ease-out">
            <div className="flex items-center justify-between text-[11px] mb-1">
              <span className="uppercase tracking-wider font-extrabold text-[#22D3EE] truncate max-w-[120px]">
                {game.genre}
              </span>
              <span className="text-white/60 font-semibold">{game.releaseYear}</span>
            </div>

            <h4
              className="font-manrope font-black text-white text-sm sm:text-base line-clamp-1 leading-snug drop-shadow-md group-hover:text-[#22D3EE] transition-colors"
              title={game.title}
            >
              {game.title}
            </h4>

            {game.platform && game.platform.length > 0 && (
              <div className="flex items-center gap-1.5 mt-1.5">
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-black/60 text-white/80 border border-white/10">
                  {game.platform[0]}
                </span>
                {game.platform.length > 1 && (
                  <span className="text-[10px] text-white/50 font-medium">
                    +{game.platform.length - 1}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Center Quick Launch / Play Icon with Pulsating Glow on Hover */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-15">
          <button
            type="button"
            onClick={handlePlayClick}
            className="w-12 h-12 rounded-full bg-[#22D3EE] text-[#080F0A] flex items-center justify-center shadow-[0_0_25px_rgba(34,211,238,0.7)] transform scale-75 group-hover:scale-100 hover:scale-110 hover:bg-[#38bdf8] transition-all duration-300 pointer-events-auto cursor-pointer"
            title="Play / View Game"
          >
            <Gamepad2 className="w-6 h-6" />
          </button>
        </div>

        {/* Top Badges (Floating Star Rating & Bookmark - Animated on Hover) */}
        <div className="absolute top-3 inset-x-3 flex items-center justify-between pointer-events-none z-20">
          {/* Star Rating Badge - Animates in from top-left */}
          <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-black/85 backdrop-blur-md text-xs font-bold text-amber-400 border border-white/15 shadow-lg transform -translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 ease-out">
            <Star className="w-3.5 h-3.5 fill-amber-400 transform group-hover:rotate-12 transition-transform duration-300" />
            <span>{game.rating ? Number(game.rating).toFixed(1) : '9.0'}</span>
          </div>

          {/* Bookmark Action Button - Animates in from top-right */}
          <button
            type="button"
            onClick={handleSaveClick}
            className={`p-2 rounded-xl backdrop-blur-md transition-all duration-300 pointer-events-auto border shadow-lg transform -translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 hover:scale-110 active:scale-95 delay-75 cursor-pointer ${
              saved
                ? 'bg-[#22D3EE] text-[#080F0A] border-[#22D3EE] shadow-[0_0_15px_rgba(34,211,238,0.5)]'
                : 'bg-black/85 text-white/80 hover:text-white hover:bg-black border-white/15'
            }`}
            title={saved ? 'Remove from My Games' : 'Save to Library'}
          >
            <Bookmark className={`w-3.5 h-3.5 ${saved ? 'fill-[#080F0A]' : ''}`} />
          </button>
        </div>
      </Link>
    </div>
  );
};

export default GameCard;
