import React from 'react';
import { Play, Pause, Plus, Bookmark } from 'lucide-react';
import { useMusicPlayer } from '../../context/MusicPlayerContext';
import { useLibrary } from '../../context/LibraryContext';
import SafeImage from '../common/SafeImage';

const SongCard = ({ song, playlistContext = null, className = '' }) => {
  const { currentTrack, isPlaying, playTrack, togglePlay } = useMusicPlayer();
  const { isSaved, toggleSave } = useLibrary();

  const isCurrent = currentTrack && currentTrack._id === song._id;
  const isThisPlaying = isCurrent && isPlaying;
  const saved = isSaved('song', song._id);

  const handlePlayClick = (e) => {
    e.preventDefault();
    if (isCurrent) {
      togglePlay();
    } else {
      playTrack(song, playlistContext);
    }
  };

  const handleSaveClick = (e) => {
    e.preventDefault();
    toggleSave('song', song);
  };

  return (
    <div className={`group relative flex-shrink-0 w-40 sm:w-48 rounded-2xl liquid-glass overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl border border-white/10 hover:border-[#E10600]/60 ${className}`}>
      {/* Artwork */}
      <div className="relative aspect-square w-full overflow-hidden bg-black/40">
        <SafeImage
          src={song.coverUrl}
          alt={song.title}
          type="music"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />

        {/* Hover / Playing Overlay */}
        <div className={`absolute inset-0 bg-black/50 transition-opacity duration-300 flex items-center justify-center ${isThisPlaying ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
          <button
            onClick={handlePlayClick}
            className="w-11 h-11 rounded-full bg-[#E10600] text-white flex items-center justify-center shadow-glow-signal transform scale-90 hover:scale-105 transition-all"
            aria-label={isThisPlaying ? 'Pause' : 'Play'}
          >
            {isThisPlaying ? (
              <Pause className="w-5 h-5 fill-white" />
            ) : (
              <Play className="w-5 h-5 ml-0.5 fill-white" />
            )}
          </button>
        </div>

        {/* Active Equalizer animation when playing */}
        {isThisPlaying && (
          <div className="absolute bottom-2.5 right-2.5 flex items-end gap-1 px-2 py-1 rounded bg-black/70 backdrop-blur-sm pointer-events-none">
            <span className="w-1 bg-[#E10600] animate-eq-1 rounded-full" />
            <span className="w-1 bg-[#E10600] animate-eq-2 rounded-full" />
            <span className="w-1 bg-[#E10600] animate-eq-3 rounded-full" />
            <span className="w-1 bg-[#E10600] animate-eq-4 rounded-full" />
          </div>
        )}

        {/* Save button top right */}
        <button
          onClick={handleSaveClick}
          className={`absolute top-2.5 right-2.5 p-1.5 rounded-md backdrop-blur-md transition-opacity duration-200 ${
            saved ? 'bg-[#E10600] text-white opacity-100' : 'bg-black/60 text-white/70 hover:text-white opacity-0 group-hover:opacity-100'
          }`}
          title={saved ? 'Remove from Saved Songs' : 'Save to Library'}
        >
          <Bookmark className={`w-3.5 h-3.5 ${saved ? 'fill-white' : ''}`} />
        </button>
      </div>

      {/* Info Content */}
      <div className="p-3">
        <h3
          onClick={handlePlayClick}
          className={`text-sm font-bold truncate cursor-pointer transition-colors ${
            isCurrent ? 'text-[#E10600]' : 'text-white hover:text-[#E10600]'
          }`}
          title={song.title}
        >
          {song.title}
        </h3>
        <p className="text-xs text-white/60 truncate mt-0.5" title={song.artist}>
          {song.artist}
        </p>

        <div className="flex items-center justify-between text-[11px] text-white/40 mt-2">
          <span>{song.genre}</span>
          <span>{song.duration}</span>
        </div>
      </div>
    </div>
  );
};

export default SongCard;
