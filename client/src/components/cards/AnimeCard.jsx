import React from 'react';
import { Link } from 'react-router-dom';
import { Star, Bookmark, Play } from 'lucide-react';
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

  return (
    <div className={`group relative flex-shrink-0 w-44 sm:w-52 rounded-2xl liquid-glass overflow-hidden transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl border border-white/10 hover:border-[#D41514]/60 ${className}`}>
      {/* Poster */}
      <Link to={`/anime/${anime._id}`} className="block relative aspect-[2/3] w-full overflow-hidden bg-black/40">
        <SafeImage
          src={anime.posterUrl}
          alt={anime.title}
          type="anime"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Hover Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center pointer-events-none">
          <div className="w-12 h-12 rounded-full bg-[#D41514] text-white flex items-center justify-center shadow-lg transform scale-75 group-hover:scale-100 transition-transform duration-300">
            <Play className="w-5 h-5 ml-0.5 fill-white" />
          </div>
        </div>

        {/* Top Badges */}
        <div className="absolute top-2.5 inset-x-2.5 flex items-center justify-between pointer-events-none z-10">
          <div className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-black/70 backdrop-blur-md text-[11px] font-bold text-amber-400 border border-white/10">
            <Star className="w-3 h-3 fill-amber-400" />
            <span>{anime.rating ? anime.rating.toFixed(1) : '8.9'}</span>
          </div>

          <button
            onClick={handleWatchlistClick}
            className={`p-1.5 rounded-md backdrop-blur-md transition-colors pointer-events-auto ${
              saved
                ? 'bg-[#D41514] text-white'
                : 'bg-black/70 text-white/70 hover:text-white hover:bg-black/90'
            }`}
            title={saved ? 'Remove from Anime List' : 'Add to Anime List'}
          >
            <Bookmark className={`w-3.5 h-3.5 ${saved ? 'fill-white' : ''}`} />
          </button>
        </div>

        {/* Status / Episodes badge */}
        <div className="absolute bottom-2 inset-x-2 flex items-center justify-between pointer-events-none z-10">
          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-black/80 backdrop-blur-sm text-[#D41514]">
            {anime.status || 'Ongoing'}
          </span>
          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-black/80 backdrop-blur-sm text-white/80">
            {anime.totalEpisodes ? `${anime.totalEpisodes} Eps` : 'TV'}
          </span>
        </div>
      </Link>

      {/* Info Content */}
      <div className="p-3">
        <Link to={`/anime/${anime._id}`}>
          <h3 className="text-sm font-bold text-white truncate hover:text-[#D41514] transition-colors" title={anime.title}>
            {anime.title}
          </h3>
        </Link>
        {anime.altTitle && (
          <p className="text-[11px] text-white/40 truncate font-light" title={anime.altTitle}>
            {anime.altTitle}
          </p>
        )}

        <div className="flex items-center justify-between text-[11px] text-white/50 mt-1">
          <span>{anime.releaseYear}</span>
          <span className="truncate max-w-[90px]">{anime.genres?.[0] || 'Anime'}</span>
        </div>
      </div>
    </div>
  );
};

export default AnimeCard;
