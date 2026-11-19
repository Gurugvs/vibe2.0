import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Bookmark, Play } from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import SafeImage from '../common/SafeImage';

const MovieCard = ({ movie, className = '', showInfo = false }) => {
  const { isSaved, toggleSave } = useLibrary();
  const saved = isSaved('movie', movie._id);

  const handleWatchlistClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleSave('movie', movie);
  };

  const hasCustomWidth = className.includes('w-');
  const widthClasses = hasCustomWidth ? '' : 'w-44 sm:w-52 flex-shrink-0';

  return (
    <div className={`group relative rounded-2xl liquid-glass overflow-hidden transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl border border-white/10 hover:border-[#6366F1]/50 ${widthClasses} ${className}`}>
      {/* Poster */}
      <Link to={`/movies/${movie._id}`} className="block relative aspect-[2/3] w-full overflow-hidden bg-black/40">
        <SafeImage
          src={movie.posterUrl}
          alt={movie.title}
          type="movie"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Hover Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center p-3 pointer-events-none">
          <div className="w-12 h-12 rounded-full bg-[#6366F1] text-white flex items-center justify-center shadow-lg transform scale-75 group-hover:scale-100 transition-transform duration-300 mb-2">
            <Play className="w-5 h-5 ml-0.5 fill-white" />
          </div>
          <p className="text-xs font-bold text-white text-center line-clamp-1">{movie.title}</p>
          <p className="text-[10px] text-white/60 font-mono mt-0.5">{movie.releaseYear} • {movie.genres?.[0] || 'Movie'}</p>
        </div>

        {/* Top Badges */}
        <div className="absolute top-2.5 inset-x-2.5 flex items-center justify-between pointer-events-none z-10">
          <div className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-black/60 backdrop-blur-md text-[11px] font-bold text-amber-400 border border-white/10">
            <Star className="w-3 h-3 fill-amber-400" />
            <span>{movie.rating ? movie.rating.toFixed(1) : '8.5'}</span>
          </div>

          <button
            onClick={handleWatchlistClick}
            className={`p-1.5 rounded-md backdrop-blur-md transition-colors pointer-events-auto ${
              saved
                ? 'bg-[#6366F1] text-white'
                : 'bg-black/60 text-white/70 hover:text-white hover:bg-black/80'
            }`}
            title={saved ? 'Remove from Watchlist' : 'Add to Watchlist'}
          >
            <Bookmark className={`w-3.5 h-3.5 ${saved ? 'fill-white' : ''}`} />
          </button>
        </div>

        {/* Duration badge at bottom poster */}
        {movie.duration && (
          <span className="absolute bottom-2 right-2 z-10 text-[10px] font-semibold px-1.5 py-0.5 rounded bg-black/70 backdrop-blur-sm text-white/80">
            {movie.duration}
          </span>
        )}
      </Link>

      {/* Optional Info Content (Removed by default for clean poster style) */}
      {showInfo && (
        <div className="p-3">
          <Link to={`/movies/${movie._id}`}>
            <h3 className="text-sm font-bold text-white truncate hover:text-[#D21319] transition-colors" title={movie.title}>
              {movie.title}
            </h3>
          </Link>

          <div className="flex items-center justify-between text-[11px] text-white/50 mt-1">
            <span>{movie.releaseYear}</span>
            <span className="truncate max-w-[90px]">{movie.genres?.[0] || 'Movie'}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default MovieCard;
