import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize, Minimize, RotateCcw, X, Download } from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';

const MediaPlayer = ({
  isOpen,
  onClose,
  title,
  subtitle,
  videoUrl,
  downloadUrl,
  itemType = 'movie',
  itemId,
  seasonNumber = 1,
  episodeNumber = 1
}) => {
  const { updateProgress } = useLibrary();
  const videoRef = useRef(null);
  const containerRef = useRef(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.9);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [hasError, setHasError] = useState(false);
  const hideControlsTimeout = useRef(null);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      setIsPlaying(true);
      if (videoRef.current) {
        videoRef.current.play().catch(() => setIsPlaying(false));
      }
    } else {
      document.body.style.overflow = 'auto';
      if (videoRef.current) {
        videoRef.current.pause();
      }
    }
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [isOpen, videoUrl]);

  // Periodic progress saving for Continue Watching
  useEffect(() => {
    if (!isOpen || !itemId || !isPlaying) return;

    const interval = setInterval(() => {
      if (videoRef.current && duration > 0) {
        updateProgress(itemType, itemId, Math.floor(videoRef.current.currentTime), Math.floor(duration), seasonNumber, episodeNumber);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [isOpen, isPlaying, itemId, itemType, duration, seasonNumber, episodeNumber]);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
      // save progress immediately on pause
      if (duration > 0 && itemId) {
        updateProgress(itemType, itemId, Math.floor(videoRef.current.currentTime), Math.floor(duration), seasonNumber, episodeNumber);
      }
    } else {
      videoRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      setDuration(videoRef.current.duration);
      setHasError(false);
    }
  };

  const handleSeek = (e) => {
    const newTime = parseFloat(e.target.value);
    if (videoRef.current) {
      videoRef.current.currentTime = newTime;
      setCurrentTime(newTime);
    }
  };

  const handleVolumeChange = (e) => {
    const val = parseFloat(e.target.value);
    setVolume(val);
    if (videoRef.current) {
      videoRef.current.volume = val;
      videoRef.current.muted = val === 0;
      setIsMuted(val === 0);
    }
  };

  const toggleMute = () => {
    if (!videoRef.current) return;
    if (isMuted) {
      videoRef.current.muted = false;
      videoRef.current.volume = volume || 0.8;
      setIsMuted(false);
    } else {
      videoRef.current.muted = true;
      setIsMuted(true);
    }
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const handleMouseMove = () => {
    setControlsVisible(true);
    clearTimeout(hideControlsTimeout.current);
    hideControlsTimeout.current = setTimeout(() => {
      if (isPlaying) setControlsVisible(false);
    }, 3000);
  };

  const formatTime = (secs) => {
    if (isNaN(secs)) return '0:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-xl p-2 sm:p-6">
      <div
        ref={containerRef}
        onMouseMove={handleMouseMove}
        className="relative w-full max-w-5xl aspect-video rounded-3xl overflow-hidden bg-black border border-white/20 shadow-2xl flex items-center justify-center group"
      >
        {/* Close Button top right */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-30 p-2 rounded-full bg-black/70 hover:bg-black text-white/80 hover:text-white backdrop-blur-md transition-all"
        >
          <X className="w-6 h-6" />
        </button>

        {/* Video Element */}
        {videoUrl && !hasError ? (
          <video
            ref={videoRef}
            src={videoUrl}
            className="w-full h-full object-contain cursor-pointer"
            onClick={togglePlay}
            onTimeUpdate={handleTimeUpdate}
            onLoadedMetadata={handleLoadedMetadata}
            onError={() => setHasError(true)}
            playsInline
          />
        ) : (
          <div className="text-center p-8">
            <p className="text-lg font-bold text-white mb-2">Authorized Stream Unavailable</p>
            <p className="text-sm text-white/50 max-w-md mx-auto">
              This content is currently awaiting authorized provider playback clearance. Details and trailers remain accessible.
            </p>
          </div>
        )}

        {/* Controls Overlay */}
        <div
          className={`
            absolute inset-x-0 bottom-0 z-20 p-4 sm:p-6
            bg-gradient-to-t from-black/95 via-black/60 to-transparent
            transition-opacity duration-300
            ${controlsVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'}
          `}
        >
          {/* Header Title info in player */}
          <div className="mb-2">
            <h4 className="text-base sm:text-lg font-bold text-white truncate">{title}</h4>
            {subtitle && <p className="text-xs text-white/60 truncate">{subtitle}</p>}
          </div>

          {/* Progress Bar */}
          <div className="flex items-center gap-3 mb-3">
            <span className="text-xs text-white/70 font-mono w-10 text-right">{formatTime(currentTime)}</span>
            <input
              type="range"
              min="0"
              max={duration || 100}
              step="0.5"
              value={currentTime}
              onChange={handleSeek}
              className="flex-1 h-1.5 bg-white/20 rounded-lg appearance-none cursor-pointer accent-red-600 focus:outline-none"
            />
            <span className="text-xs text-white/70 font-mono w-10">{formatTime(duration)}</span>
          </div>

          {/* Control Buttons Row */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <button
                onClick={togglePlay}
                className="p-2.5 rounded-full bg-white text-black hover:bg-neutral-200 transition-transform active:scale-90"
              >
                {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 ml-0.5 fill-current" />}
              </button>

              <button
                onClick={() => { if (videoRef.current) videoRef.current.currentTime -= 10; }}
                className="text-white/70 hover:text-white transition-colors"
                title="Rewind 10s"
              >
                <RotateCcw className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-2">
                <button onClick={toggleMute} className="text-white/70 hover:text-white">
                  {isMuted || volume === 0 ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                </button>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={isMuted ? 0 : volume}
                  onChange={handleVolumeChange}
                  className="w-20 h-1 bg-white/20 rounded-lg appearance-none cursor-pointer accent-white"
                />
              </div>
            </div>

            <div className="flex items-center gap-2">
              {(downloadUrl || videoUrl) && (
                <a
                  href={downloadUrl || videoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-all backdrop-blur-md"
                  title="Download Video"
                >
                  <Download className="w-3.5 h-3.5 text-[#39FF88]" />
                  <span className="hidden sm:inline">Download</span>
                </a>
              )}
              <button
                onClick={toggleFullscreen}
                className="text-white/70 hover:text-white p-2"
                title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
              >
                {isFullscreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MediaPlayer;
