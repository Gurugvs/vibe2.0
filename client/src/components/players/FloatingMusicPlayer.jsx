import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Shuffle,
  Repeat,
  ListMusic,
  ChevronDown,
  ChevronUp,
  X,
  Film
} from 'lucide-react';
import { useMusicPlayer } from '../../context/MusicPlayerContext';

const FloatingMusicPlayer = () => {
  const location = useLocation();
  const {
    currentTrack,
    isPlaying,
    isYouTube,
    showVideo,
    setShowVideo,
    queue,
    queueIndex,
    currentTime,
    duration,
    volume,
    isMuted,
    isShuffle,
    isRepeat,
    togglePlay,
    handleNext,
    handlePrev,
    seek,
    setVolume,
    toggleMute,
    toggleShuffle,
    toggleRepeat,
    playTrack
  } = useMusicPlayer();

  const [showQueue, setShowQueue] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);

  const isAdmin = location.pathname.startsWith('/admin');

  const formatTime = (secs) => {
    if (isNaN(secs)) return '0:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <>
      {/* Persistent YouTube / YouTube Music Audio Container (Always mounted in DOM) */}
      <div
        className={`fixed z-50 transition-all ${
          showVideo && isYouTube && !isAdmin && currentTrack
            ? 'bottom-44 right-4 sm:right-10 w-72 sm:w-80 h-44 sm:h-48 rounded-2xl overflow-hidden border border-white/20 shadow-2xl bg-black pointer-events-auto flex flex-col'
            : 'pointer-events-none opacity-0 -bottom-[9999px] -left-[9999px] w-64 h-40'
        }`}
      >
        {showVideo && isYouTube && !isAdmin && currentTrack && (
          <div className="flex items-center justify-between px-3 py-1.5 bg-black/80 border-b border-white/10 text-white flex-shrink-0">
            <span className="text-[11px] font-bold text-red-400 flex items-center gap-1.5">
              <Film className="w-3.5 h-3.5" />
              <span>YouTube Music Stream</span>
            </span>
            <button
              onClick={() => setShowVideo(false)}
              className="p-1 rounded-md text-white/60 hover:text-white hover:bg-white/10"
              title="Close Video"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
        <div className="flex-1 w-full h-full bg-black">
          <div id="vibe-yt-music-player" className="w-full h-full" />
        </div>
      </div>

      {/* Do not render floating bar inside Admin or when no track is selected */}
      {isAdmin || !currentTrack ? null : (
        <>
          {/* Queue Drawer Modal / Slide Up */}
          {showQueue && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:p-6 bg-black/60 backdrop-blur-sm">
          <div
            className="fixed inset-0"
            onClick={() => setShowQueue(false)}
          />
          <div className="
            relative w-full max-w-xl z-10
            liquid-glass-elevated rounded-t-3xl sm:rounded-3xl p-6
            border border-white/20 shadow-2xl mb-24 max-h-[60vh] flex flex-col
          ">
            <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-4">
              <div className="flex items-center gap-2">
                <ListMusic className="w-5 h-5 text-[#E10600]" />
                <h3 className="text-base font-bold text-white">Up Next in Queue ({queue.length})</h3>
              </div>
              <button
                onClick={() => setShowQueue(false)}
                className="p-1 rounded-lg text-white/50 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="overflow-y-auto space-y-2 flex-1 pr-1">
              {queue.map((track, idx) => {
                const isSelected = track._id === currentTrack._id;
                return (
                  <div
                    key={`${track._id}-${idx}`}
                    onClick={() => playTrack(track)}
                    className={`
                      flex items-center gap-3 p-2.5 rounded-xl cursor-pointer transition-colors
                      ${isSelected ? 'bg-white/15 border border-[#E10600]/50' : 'hover:bg-white/5'}
                    `}
                  >
                    <img
                      src={track.coverUrl}
                      alt={track.title}
                      className="w-10 h-10 rounded-lg object-cover bg-black/40"
                    />
                    <div className="flex-1 min-w-0">
                      <p className={`text-xs sm:text-sm font-semibold truncate ${isSelected ? 'text-[#E10600]' : 'text-white'}`}>
                        {track.title}
                      </p>
                      <p className="text-[11px] text-white/50 truncate">{track.artist}</p>
                    </div>
                    {isSelected && isPlaying && (
                      <div className="flex items-end gap-0.5 h-3">
                        <span className="w-0.5 bg-[#E10600] animate-eq-1 rounded-full" />
                        <span className="w-0.5 bg-[#E10600] animate-eq-2 rounded-full" />
                        <span className="w-0.5 bg-[#E10600] animate-eq-3 rounded-full" />
                      </div>
                    )}
                    <span className="text-xs text-white/40 font-mono">{track.duration}</span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Floating Music Bar */}
      <div className="
        fixed bottom-20 left-1/2 -translate-x-1/2 z-40
        w-[95%] max-w-4xl
        transition-all duration-300
      ">
        <div className="
          relative rounded-2xl liquid-glass-elevated
          border border-white/20 p-2.5 sm:p-3
          shadow-2xl backdrop-blur-2xl bg-[#2A2A2A]/90
        ">
          {/* Top Progress Scrub Bar */}
          <div
            onClick={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const clickX = e.clientX - rect.left;
              const ratio = clickX / rect.width;
              seek(ratio * duration);
            }}
            className="absolute -top-1.5 inset-x-4 h-2 group cursor-pointer flex items-center"
          >
            <div className="w-full h-1 bg-white/15 rounded-full overflow-hidden group-hover:h-1.5 transition-all">
              <div
                className="h-full bg-[#E10600] rounded-full relative"
                style={{ width: `${progressPercent}%` }}
              >
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full bg-white opacity-0 group-hover:opacity-100 shadow" />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            {/* Track Info */}
            <div className="flex items-center gap-3 min-w-0 max-w-[28%] sm:max-w-[32%]">
              <div className="relative w-11 h-11 sm:w-12 sm:h-12 rounded-xl overflow-hidden flex-shrink-0 bg-black/40">
                <img
                  src={currentTrack.coverUrl}
                  alt={currentTrack.title}
                  className="w-full h-full object-cover"
                />
                {/* Equalizer overlay */}
                {isPlaying && (
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center gap-0.5">
                    <span className="w-1 bg-[#E10600] animate-eq-1 rounded-full" />
                    <span className="w-1 bg-[#E10600] animate-eq-2 rounded-full" />
                    <span className="w-1 bg-[#E10600] animate-eq-3 rounded-full" />
                    <span className="w-1 bg-[#E10600] animate-eq-4 rounded-full" />
                  </div>
                )}
              </div>

              <div className="min-w-0">
                <h4 className="text-xs sm:text-sm font-bold text-[#C0C0C0] truncate" title={currentTrack.title}>
                  {currentTrack.title}
                </h4>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <p className="text-[11px] text-white/50 truncate" title={currentTrack.artist}>
                    {currentTrack.artist}
                  </p>
                  {isYouTube && (
                    <button
                      onClick={() => setShowVideo(!showVideo)}
                      className={`px-1.5 py-0.5 rounded text-[9px] font-bold font-mono transition-colors border flex items-center gap-1 ${
                        showVideo
                          ? 'bg-red-600 text-white border-red-500'
                          : 'bg-red-600/20 text-red-400 border-red-500/30 hover:bg-red-600/30'
                      }`}
                      title="Toggle YouTube Video Player"
                    >
                      <span>YT</span>
                      <span className="text-[8px] opacity-75">{showVideo ? 'Hide' : 'Video'}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Playback Controls & Timers */}
            <div className="flex flex-col items-center gap-1 flex-1 max-w-md">
              <div className="flex items-center gap-2 sm:gap-4">
                <button
                  onClick={toggleShuffle}
                  className={`p-1.5 rounded-lg transition-colors hidden sm:block ${isShuffle ? 'text-[#E10600]' : 'text-white/40 hover:text-white'}`}
                  title="Shuffle"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                </button>

                <button
                  onClick={handlePrev}
                  className="p-1.5 text-[#C0C0C0] hover:text-white transition-transform active:scale-90"
                  title="Previous Track"
                >
                  <SkipBack className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
                </button>

                <button
                  onClick={togglePlay}
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#E10600] text-white flex items-center justify-center shadow-glow-signal hover:bg-[#f5140e] transition-transform active:scale-95"
                  aria-label={isPlaying ? 'Pause' : 'Play'}
                >
                  {isPlaying ? (
                    <Pause className="w-4 h-4 fill-white" />
                  ) : (
                    <Play className="w-4 h-4 ml-0.5 fill-white" />
                  )}
                </button>

                <button
                  onClick={handleNext}
                  className="p-1.5 text-[#C0C0C0] hover:text-white transition-transform active:scale-90"
                  title="Next Track"
                >
                  <SkipForward className="w-4 h-4 sm:w-5 sm:h-5 fill-current" />
                </button>

                <button
                  onClick={toggleRepeat}
                  className={`p-1.5 rounded-lg transition-colors hidden sm:block ${isRepeat ? 'text-[#E10600]' : 'text-white/40 hover:text-white'}`}
                  title="Repeat"
                >
                  <Repeat className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Time display */}
              <div className="text-[10px] font-mono text-white/40 hidden sm:flex items-center gap-1">
                <span>{formatTime(currentTime)}</span>
                <span>/</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>

            {/* Right Side: Volume & Queue */}
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="hidden md:flex items-center gap-2">
                <button onClick={toggleMute} className="text-white/50 hover:text-white">
                  {isMuted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </button>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={isMuted ? 0 : volume}
                  onChange={(e) => setVolume(parseFloat(e.target.value))}
                  className="w-16 h-1 bg-white/20 rounded-lg appearance-none cursor-pointer accent-[#E10600]"
                />
              </div>

              <button
                onClick={() => setShowQueue(!showQueue)}
                className={`p-2 rounded-xl transition-colors ${showQueue ? 'bg-[#E10600] text-white' : 'liquid-glass text-white/70 hover:text-white'}`}
                title="View Queue"
              >
                <ListMusic className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
      </>
    )}
    </>
  );
};

export default FloatingMusicPlayer;
