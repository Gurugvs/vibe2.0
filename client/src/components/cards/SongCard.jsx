import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Bookmark } from 'lucide-react';
import { useMusicPlayer } from '../../context/MusicPlayerContext';
import { useLibrary } from '../../context/LibraryContext';
import SafeImage from '../common/SafeImage';

const SongCard = ({ song, playlistContext = null, className = '' }) => {
  const navigate = useNavigate();
  const { currentTrack, isPlaying, playTrack, togglePlay } = useMusicPlayer();
  const { isSaved, toggleSave } = useLibrary();

  const isCurrent = currentTrack && currentTrack._id === song._id;
  const isThisPlaying = isCurrent && isPlaying;
  const saved = isSaved('song', song._id);

  const handlePlayClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isCurrent) {
      togglePlay();
    } else {
      playTrack(song, playlistContext);
    }
  };

  const handleSaveClick = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleSave('song', song);
  };

  const hasCustomWidth = className.includes('w-');
  const widthClasses = hasCustomWidth ? '' : 'flex-shrink-0 w-40 sm:w-48';
  const isLetterboxedYtThumb = /(img\.youtube\.com|i\d*\.ytimg\.com)\/vi\/.*\/(hqdefault|sddefault|default)\.jpg/i.test(song.coverUrl || '');

  return (
    <div
      onClick={() => navigate(`/music/${song._id}`)}
      className={`group relative rounded-2xl bg-[#0b0a12] overflow-hidden transition-all duration-300 ease-out hover:-translate-y-2 hover:shadow-[0_16px_36px_rgba(168,85,247,0.35)] border cursor-pointer ${widthClasses} ${
        isCurrent
          ? 'border-[#A855F7]/70 shadow-[0_12px_30px_rgba(168,85,247,0.35)]'
          : 'border-white/10 hover:border-[#A855F7]/60'
      } ${className}`}
    >
      {/* Full-Bleed Square Cover Artwork */}
      <div className="relative aspect-square w-full overflow-hidden bg-black/50">
        <SafeImage
          src={song.coverUrl}
          alt={song.title}
          type="music"
          className="w-full h-full"
          imgClassName={`transition-transform duration-500 ease-out ${
            isLetterboxedYtThumb
              ? 'scale-[1.42] group-hover:scale-[1.52]'
              : 'group-hover:scale-110'
          }`}
        />

        {/* Animated Gradient Vignette Overlay on Hover / Playing */}
        <div
          className={`absolute inset-0 bg-gradient-to-t from-[#08070d] via-[#08070d]/55 to-transparent transition-opacity duration-300 flex flex-col justify-end p-3 z-10 ${
            isThisPlaying ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
          }`}
        >
          <div
            className={`transform transition-transform duration-300 ease-out ${
              isThisPlaying ? 'translate-y-0' : 'translate-y-2 group-hover:translate-y-0'
            }`}
          >
            <h3
              className={`text-xs sm:text-sm font-black truncate drop-shadow-md ${
                isCurrent ? 'text-[#C084FC]' : 'text-white'
              }`}
              title={song.title}
            >
              {song.title}
            </h3>
            <p className="text-[11px] text-white/70 truncate" title={song.artist}>
              {song.artist}
            </p>
          </div>
        </div>

        {/* Top Badges: Duration / Genre & Bookmark (Animated Slide-In on Hover) */}
        <div className="absolute top-2.5 inset-x-2.5 flex items-center justify-between pointer-events-none z-20">
          {song.duration ? (
            <span className="px-2 py-0.5 rounded-lg bg-black/80 backdrop-blur-md text-[10px] font-bold text-[#C084FC] border border-white/15 shadow-md transform -translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 ease-out">
              {song.duration}
            </span>
          ) : (
            <span />
          )}

          <button
            type="button"
            onClick={handleSaveClick}
            className={`p-1.5 rounded-xl backdrop-blur-md transition-all duration-300 pointer-events-auto border shadow-lg cursor-pointer hover:scale-110 active:scale-95 ${
              saved
                ? 'bg-[#A855F7] text-white border-[#A855F7] opacity-100 translate-y-0 shadow-[0_0_14px_rgba(168,85,247,0.6)]'
                : 'bg-black/80 text-white/80 hover:text-white border-white/15 -translate-y-3 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 delay-75'
            }`}
            title={saved ? 'Remove from Saved Songs' : 'Save to Library'}
          >
            <Bookmark className={`w-3.5 h-3.5 ${saved ? 'fill-white' : ''}`} />
          </button>
        </div>

        {/* Active Equalizer Animation When Playing */}
        {isThisPlaying && (
          <div className="absolute bottom-2.5 right-2.5 z-20 flex items-end gap-1 px-2 py-1 rounded-lg bg-black/75 backdrop-blur-md border border-[#A855F7]/40 pointer-events-none">
            <span className="w-1 bg-[#A855F7] animate-eq-1 rounded-full" />
            <span className="w-1 bg-[#A855F7] animate-eq-2 rounded-full" />
            <span className="w-1 bg-[#A855F7] animate-eq-3 rounded-full" />
            <span className="w-1 bg-[#A855F7] animate-eq-4 rounded-full" />
          </div>
        )}
      </div>
    </div>
  );
};

export default SongCard;
