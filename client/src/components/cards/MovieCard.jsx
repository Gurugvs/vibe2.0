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
  const widthClasses = hasCustomWidth ? '' : 'w-56 sm:w-64 md:w-72 lg:w-80 flex-shrink-0';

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
        <div className="absolute inset-0 bg-gradient-to-t from-[#090B10] via-[#090B10]/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4 z-10">
          {/* Quick Details in Overlay */}
          <div className="transform translate-y-1 group-hover:translate-y-0 transition-transform duration-300">
            <div className="flex items-center gap-1.5 mb-1">
              {movie.contentType === 'series' && (
                <span className="px-1.5 py-0.5 rounded bg-[#8B5CF6] text-[10px] font-black text-white uppercase tracking-wider shadow-sm">
                  SERIES
                </span>
              )}
              {movie.series && (
                <span className="text-[11px] font-semibold text-[#D9A441] truncate max-w-[160px]" title={movie.series}>
                  {movie.series}
                </span>
              )}
            </div>
            <h4 className="font-manrope font-bold text-white text-sm sm:text-base line-clamp-1 leading-snug drop-shadow-sm">
              {movie.title}
            </h4>
            <div className="flex items-center gap-2 text-xs text-[#A1A8B7] mt-1 font-sans">
              <span>{movie.releaseYear}</span>
              <span>•</span>
              <span className="truncate max-w-[120px]">{movie.genres?.[0] || 'Movie'}</span>
              {movie.duration && (
                <>
                  <span>•</span>
                  <span>{movie.duration}</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Center Quick Play Trailer Action (Animates on Hover) */}
        {onPlay && (
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none z-15">
            <button
              onClick={handlePlayClick}
              className="w-12 h-12 rounded-full bg-[#D9A441] text-[#090B10] flex items-center justify-center shadow-[0_0_25px_rgba(217,164,65,0.6)] transform scale-75 group-hover:scale-100 hover:scale-110 hover:bg-[#ECC266] transition-all duration-300 pointer-events-auto cursor-pointer"
              title="Watch Trailer"
            >
              <Play className="w-5 h-5 ml-0.5 fill-current" />
            </button>
          </div>
        )}

        {/* Top Badges (Floating Star Rating & Bookmark - Animated on Hover) */}
        <div className="absolute top-3 inset-x-3 flex items-center justify-between pointer-events-none z-20">
          {/* Star Rating Badge - Animates in from top-left */}
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#090B10]/90 backdrop-blur-md text-xs font-bold text-[#D9A441] border border-white/[0.12] shadow-lg transform -translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 ease-out">
            <Star className="w-3.5 h-3.5 fill-[#D9A441] transform group-hover:rotate-12 transition-transform duration-300" />
            <span>{movie.rating ? Number(movie.rating).toFixed(1) : '8.5'}</span>
          </div>

          {/* Bookmark Action Button - Animates in from top-right */}
          <button
            onClick={handleWatchlistClick}
            className={`p-2 rounded-xl backdrop-blur-md transition-all duration-300 pointer-events-auto border shadow-lg transform -translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 hover:scale-110 active:scale-95 delay-75 ${
              saved
                ? 'bg-[#D9A441] text-[#090B10] border-[#D9A441] shadow-[0_0_15px_rgba(217,164,65,0.5)]'
                : 'bg-[#090B10]/90 text-[#A1A8B7] hover:text-white hover:bg-[#1C2230] border-white/[0.12]'
            }`}
            title={saved ? 'Remove from Watchlist' : 'Add to Watchlist'}
          >
            <Bookmark className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Bottom Duration Badge - Animates in from bottom-right on Hover */}
        {movie.duration && (
          <span className="absolute bottom-3 right-3 z-20 text-xs font-semibold px-2.5 py-1 rounded-lg bg-[#090B10]/90 backdrop-blur-md text-[#D9A441] border border-white/[0.12] shadow-lg transform translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 ease-out delay-100">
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
