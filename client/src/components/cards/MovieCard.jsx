import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Bookmark, Play, Film } from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import SafeImage from '../common/SafeImage';

const MovieCard = ({ movie, className = '', showInfo = false, onPlay = null }) => {
  const { isSaved, toggleSave } = useLibrary();
  const saved = isSaved('movie', movie._id);

  const handleWatchlistClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleSave('movie', movie);
  };

  const handlePlayClick = (e) => {
    if (onPlay) {
      e.preventDefault();
      e.stopPropagation();
      onPlay(movie);
    }
  };

  const hasCustomWidth = className.includes('w-');
  const widthClasses = hasCustomWidth ? '' : 'w-44 sm:w-52 flex-shrink-0';

  return (
    <div
      className={`group relative rounded-2xl bg-[#171B25] overflow-hidden transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_16px_32px_rgba(0,0,0,0.6)] border border-white/[0.08] hover:border-[#D9A441]/40 ${widthClasses} ${className}`}
    >
      {/* Poster (2:3 aspect ratio) */}
      <Link to={`/movies/${movie._id}`} className="block relative aspect-[2/3] w-full overflow-hidden bg-[#11141C]">
        <SafeImage
          src={movie.posterUrl}
          alt={movie.title}
          type="movie"
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />

        {/* Cinematic Gradient Vignette Overlay on Hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#090B10] via-[#090B10]/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3.5 z-10">
          {/* Quick Play Action Button */}
          <div className="flex items-center justify-center mb-auto pt-6">
            <button
              onClick={handlePlayClick}
              className="w-11 h-11 rounded-full bg-[#D9A441] text-[#090B10] flex items-center justify-center shadow-[0_4px_16px_rgba(217,164,65,0.4)] transform scale-80 group-hover:scale-100 transition-transform duration-300 hover:bg-[#ECC266] cursor-pointer"
              title="Watch Trailer / Film"
            >
              <Play className="w-5 h-5 ml-0.5 fill-current" />
            </button>
          </div>

          {/* Quick Details in Overlay */}
          <div className="transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
            <h4 className="font-manrope font-semibold text-white text-xs sm:text-sm line-clamp-1 leading-snug drop-shadow-sm">
              {movie.title}
            </h4>
            <div className="flex items-center gap-1.5 text-[11px] text-[#A1A8B7] mt-1 font-sans">
              <span>{movie.releaseYear}</span>
              <span>•</span>
              <span className="truncate max-w-[90px]">{movie.genres?.[0] || 'Movie'}</span>
              {movie.duration && (
                <>
                  <span>•</span>
                  <span>{movie.duration}</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Top Badges (Floating Star Rating & Bookmark) */}
        <div className="absolute top-2.5 inset-x-2.5 flex items-center justify-between pointer-events-none z-20">
          <div className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#090B10]/80 backdrop-blur-md text-[11px] font-bold text-[#D9A441] border border-white/[0.08] shadow-sm">
            <Star className="w-3 h-3 fill-[#D9A441]" />
            <span>{movie.rating ? Number(movie.rating).toFixed(1) : '8.5'}</span>
          </div>

          <button
            onClick={handleWatchlistClick}
            className={`p-1.5 rounded-lg backdrop-blur-md transition-all duration-200 pointer-events-auto border border-white/[0.08] ${
              saved
                ? 'bg-[#D9A441] text-[#090B10] shadow-[0_0_12px_rgba(217,164,65,0.4)]'
                : 'bg-[#090B10]/80 text-[#A1A8B7] hover:text-white hover:bg-[#1C2230]'
            }`}
            title={saved ? 'Remove from Watchlist' : 'Add to Watchlist'}
          >
            <Bookmark className={`w-3.5 h-3.5 ${saved ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Bottom Duration Badge (Visible when not hovered) */}
        {movie.duration && (
          <span className="absolute bottom-2.5 right-2.5 z-10 text-[10px] font-medium px-1.5 py-0.5 rounded-md bg-[#090B10]/80 backdrop-blur-md text-[#A1A8B7] border border-white/[0.06] group-hover:opacity-0 transition-opacity duration-200">
            {movie.duration}
          </span>
        )}
      </Link>

      {/* Optional Info Content Below Poster */}
      {showInfo && (
        <div className="p-3 bg-[#171B25]">
          <Link to={`/movies/${movie._id}`}>
            <h3 className="font-manrope font-semibold text-sm text-white truncate hover:text-[#D9A441] transition-colors" title={movie.title}>
              {movie.title}
            </h3>
          </Link>
          <div className="flex items-center justify-between text-[11px] text-[#707889] mt-1 font-sans">
            <span>{movie.releaseYear}</span>
            <span className="truncate max-w-[90px]">{movie.genres?.[0] || 'Movie'}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default MovieCard;
