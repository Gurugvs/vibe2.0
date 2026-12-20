import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Bookmark } from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import SafeImage from '../common/SafeImage';

const AnimeCard = ({ anime, className = '' }) => {
  const { isSaved, toggleSave } = useLibrary();
  const saved = isSaved('anime', anime._id);

  const handleWatchlistClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleSave('anime', anime);
  };

  const hasCustomWidth = className.includes('w-');
  const widthClasses = hasCustomWidth ? '' : 'flex-shrink-0 w-44 sm:w-52';

  return (
    <div className={`group relative rounded-2xl liquid-glass overflow-hidden transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_16px_32px_rgba(0,0,0,0.6)] border border-white/10 hover:border-[#F43F5E]/60 ${widthClasses} ${className}`}>
      {/* Poster */}
      <Link to={`/anime/${anime._id}`} className="block relative aspect-[2/3] w-full overflow-hidden bg-black/40">
        <SafeImage
          src={anime.posterUrl}
          alt={anime.title}
          type="anime"
          className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />

        {/* Cinematic Gradient Vignette Overlay on Hover */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#090B10] via-[#090B10]/55 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3.5 z-10 pointer-events-none">
          <div className="transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300 ease-out">
            <h4 className="font-bold text-white text-sm line-clamp-1 leading-snug drop-shadow-sm">
              {anime.title}
            </h4>
            {anime.altTitle && (
              <p className="text-[11px] text-white/60 truncate font-light">
                {anime.altTitle}
              </p>
            )}
            <div className="flex items-center gap-1.5 text-[11px] text-white/70 mt-1">
              {anime.releaseYear && <span>{anime.releaseYear}</span>}
              {anime.releaseYear && <span>•</span>}
              <span className="truncate max-w-[100px]">{anime.genres?.[0] || 'Anime'}</span>
            </div>
          </div>
        </div>

        {/* Top Badges - Animate in on hover */}
        <div className="absolute top-2.5 inset-x-2.5 flex items-center justify-between pointer-events-none z-20">
          <div className="flex items-center gap-1 px-2 py-0.5 rounded-xl bg-black/80 backdrop-blur-md text-[11px] font-bold text-amber-400 border border-white/15 shadow-lg transform -translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 ease-out">
            <Star className="w-3 h-3 fill-amber-400 transform group-hover:rotate-12 transition-transform duration-300" />
            <span>{anime.rating ? anime.rating.toFixed(1) : '8.9'}</span>
          </div>

          <button
            onClick={handleWatchlistClick}
            className={`p-1.5 rounded-xl backdrop-blur-md transition-all duration-300 pointer-events-auto border border-white/15 shadow-lg transform -translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 hover:scale-110 active:scale-95 delay-75 ${
              saved
                ? 'bg-[#F43F5E] text-white border-[#F43F5E]'
                : 'bg-black/80 text-white/80 hover:text-white hover:bg-black/95'
            }`}
            title={saved ? 'Remove from Anime List' : 'Add to Anime List'}
          >
            <Bookmark className={`w-3.5 h-3.5 ${saved ? 'fill-white' : ''}`} />
          </button>
        </div>

        {/* Status / Episodes badge - Animate in on hover */}
        <div className="absolute top-11 inset-x-2.5 flex items-center justify-between pointer-events-none z-20 transform translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 ease-out delay-75">
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-lg bg-black/80 backdrop-blur-md text-[#F43F5E] border border-white/10">
            {anime.status || 'Ongoing'}
          </span>
          <span className="text-[10px] font-semibold px-2 py-0.5 rounded-lg bg-black/80 backdrop-blur-md text-white/85 border border-white/10">
            {anime.totalEpisodes ? `${anime.totalEpisodes} Eps` : 'TV'}
          </span>
        </div>
      </Link>
    </div>
  );
};

export default AnimeCard;
