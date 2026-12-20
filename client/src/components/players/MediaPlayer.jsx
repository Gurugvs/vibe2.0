import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize, Minimize, RotateCcw, X, Download, Film, ExternalLink, SkipForward } from 'lucide-react';
import { useLibrary } from '../../context/LibraryContext';
import API from '../../services/api';
import { safeExternalUrl, getGoogleDriveFileId, toGoogleDrivePreviewUrl, toGoogleDriveDownloadUrl } from '../../utils/url';

// Helper to detect and extract YouTube or Vimeo embed data
export const getEmbedData = (url) => {
  if (!url || typeof url !== 'string') return null;
  const str = url.trim();

  // YouTube detection (youtube.com, youtu.be, youtube-nocookie.com, shorts)
  const ytMatch = str.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=|shorts\/))([\w-]{11})/i);
  if (ytMatch && ytMatch[1]) {
    const originParam = typeof window !== 'undefined' ? `&origin=${encodeURIComponent(window.location.origin)}` : '';
    return {
      type: 'youtube',
      url: `https://www.youtube.com/embed/${ytMatch[1]}?autoplay=1&rel=0&modestbranding=1&playsinline=1${originParam}`
    };
  }

  // Vimeo detection
  const vimeoMatch = str.match(/(?:vimeo\.com\/)(\d+)/i);
  if (vimeoMatch && vimeoMatch[1]) {
    return {
      type: 'vimeo',
      url: `https://player.vimeo.com/video/${vimeoMatch[1]}?autoplay=1`
    };
  }

  // Google Drive file detection
  if (getGoogleDriveFileId(str)) {
    return {
      type: 'gdrive',
      url: toGoogleDrivePreviewUrl(str)
    };
  }

  return null;
};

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
  episodeNumber = 1,
  hasNext = false,
  nextLabel = 'Next Episode',
  autoPlayNext = true,
  onNext
}) => {
  const { updateProgress } = useLibrary();
  const videoRef = useRef(null);
  const containerRef = useRef(null);
  const videoStageRef = useRef(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.9);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [activePlayUrl, setActivePlayUrl] = useState(videoUrl || '');
  const [resolvingStream, setResolvingStream] = useState(false);
  const [webEmbedFallback, setWebEmbedFallback] = useState(false);
  const [autoNextEnabled, setAutoNextEnabled] = useState(autoPlayNext);
  const [upNextCountdown, setUpNextCountdown] = useState(null);
  const hideControlsTimeout = useRef(null);

  useEffect(() => {
    setAutoNextEnabled(autoPlayNext);
  }, [autoPlayNext]);

  useEffect(() => {
    setUpNextCountdown(null);
  }, [videoUrl, episodeNumber, seasonNumber]);

  useEffect(() => {
    if (upNextCountdown === null) return;
    if (upNextCountdown <= 0) {
      setUpNextCountdown(null);
      if (hasNext && onNext) onNext();
      return;
    }
    const timer = setTimeout(() => {
      setUpNextCountdown((c) => (c !== null ? c - 1 : null));
    }, 1000);
    return () => clearTimeout(timer);
  }, [upNextCountdown, hasNext, onNext]);

  const embedData = getEmbedData(activePlayUrl);
  const isEmbed = !!embedData;

  useEffect(() => {
    setHasError(false);
    setWebEmbedFallback(false);
    if (!videoUrl) {
      setActivePlayUrl('');
      setResolvingStream(false);
      return;
    }

    const str = videoUrl.trim();
    const isDirectVideoFile = /\.(mp4|webm|mkv|m3u8|mov|ogg)(\?.*)?$/i.test(str);
    const isKnownEmbed = !!getEmbedData(str);

    // If it's a web streaming page (e.g. anikoto.cz/watch/..., onestream.today, /stream/page/):
    if (!isDirectVideoFile && !isKnownEmbed && /^https?:\/\//i.test(str)) {
      setResolvingStream(true);
      API.get(`/movies/resolve-stream?url=${encodeURIComponent(str)}`)
        .then((res) => {
          if (res.data?.deadLink) {
            if (downloadUrl && downloadUrl.trim() && downloadUrl.trim() !== str) {
              setActivePlayUrl(downloadUrl.trim());
              setWebEmbedFallback(false);
            } else {
              setActivePlayUrl(str);
              setHasError(true);
            }
          } else if (res.data?.success && res.data?.directUrl) {
            setActivePlayUrl(res.data.directUrl);
            if (res.data?.isIframeEmbed) {
              setWebEmbedFallback(true);
            }
          } else if (res.data?.canEmbed) {
            setActivePlayUrl(str);
            setWebEmbedFallback(true);
          } else {
            setActivePlayUrl(str);
            setHasError(true);
          }
        })
        .catch(() => {
          setActivePlayUrl(str);
          setHasError(true);
        })
        .finally(() => {
          setResolvingStream(false);
        });
    } else {
      setActivePlayUrl(str);
      setResolvingStream(false);
    }
  }, [videoUrl]);

  // Handle ESC key to dismiss modal
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Handle Fullscreen state change
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  useEffect(() => {
    if (isOpen && !resolvingStream) {
      document.body.style.overflow = 'hidden';
      if (!isEmbed) {
        setIsPlaying(true);
        if (videoRef.current) {
          videoRef.current.play().catch(() => setIsPlaying(false));
        }
      }
    } else if (!isOpen) {
      document.body.style.overflow = 'auto';
      if (videoRef.current) {
        videoRef.current.pause();
      }
    }
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [isOpen, activePlayUrl, isEmbed, resolvingStream]);

  // Periodic progress saving for Continue Watching (for native video playback)
  useEffect(() => {
    if (!isOpen || !itemId || !isPlaying || isEmbed) return;

    const interval = setInterval(() => {
      if (videoRef.current && duration > 0) {
        updateProgress(itemType, itemId, Math.floor(videoRef.current.currentTime), Math.floor(duration), seasonNumber, episodeNumber);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [isOpen, isPlaying, itemId, itemType, duration, seasonNumber, episodeNumber, isEmbed]);

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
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
    const target = videoStageRef.current || containerRef.current;
    if (!target) return;
    if (!document.fullscreenElement) {
      target.requestFullscreen().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen().catch(() => {});
      setIsFullscreen(false);
    }
  };

  useEffect(() => {
    return () => {
      clearTimeout(hideControlsTimeout.current);
    };
  }, []);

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
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-2xl p-2 sm:p-4 md:p-6"
      onClick={onClose}
    >
      <div
        ref={containerRef}
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-5xl rounded-3xl overflow-hidden bg-[#070A13] border border-white/15 shadow-[0_25px_65px_rgba(0,0,0,0.95)] flex flex-col group backdrop-blur-3xl"
      >
        {/* Specular Liquid Glass Highlight Ridge */}
        <div className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-white/35 to-transparent pointer-events-none rounded-t-3xl z-20" />

        {/* Dedicated Modal Header Bar - Sits cleanly ABOVE video screen to prevent any overlap */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 border-b border-white/[0.08] bg-[#0A0E1A]/90 backdrop-blur-xl relative z-10 gap-3">
          {/* Left: Media Title & Category Tag */}
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div className="w-9 h-9 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center flex-shrink-0 text-emerald-400 shadow-inner">
              <Film className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <h4 className="text-xs sm:text-sm md:text-base font-bold text-white truncate tracking-wide">
                  {title || 'Media Playback'}
                </h4>
                {embedData?.type === 'stream-embed' ? (
                  <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                    STREAM
                  </span>
                ) : embedData?.type === 'youtube' || embedData?.type === 'vimeo' ? (
                  <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
                    TRAILER
                  </span>
                ) : (
                  <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                    DIRECT
                  </span>
                )}
              </div>
              {subtitle && (
                <p className="text-[11px] sm:text-xs text-white/50 truncate font-medium mt-0.5">
                  {subtitle}
                </p>
              )}
            </div>
          </div>

          {/* Right: Auto Next, Next Ep, Open Stream, Download Video Action & Close Button */}
          <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
            {hasNext && onNext && (
              <>
                <button
                  type="button"
                  onClick={() => setAutoNextEnabled((prev) => !prev)}
                  className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] font-bold transition-all cursor-pointer ${
                    autoNextEnabled
                      ? 'bg-[#F43F5E]/20 border-[#F43F5E]/50 text-[#F43F5E]'
                      : 'bg-white/[0.05] border-white/10 text-white/50 hover:text-white'
                  }`}
                  title="Toggle Auto-Play Next Episode"
                >
                  <span>Auto Next: {autoNextEnabled ? 'ON' : 'OFF'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUpNextCountdown(null);
                    onNext();
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F43F5E]/20 hover:bg-[#F43F5E] text-[#F43F5E] hover:text-white border border-[#F43F5E]/40 text-xs font-bold transition-all active:scale-95 cursor-pointer"
                  title={nextLabel}
                >
                  <SkipForward className="w-3.5 h-3.5 fill-current" />
                  <span className="hidden sm:inline">Next</span>
                </button>
              </>
            )}
            {safeExternalUrl(videoUrl) && (
              <a
                href={safeExternalUrl(videoUrl)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-white/80 hover:text-white border border-white/10 text-xs font-semibold transition-all active:scale-95 cursor-pointer"
                title="Open Stream in Full Tab"
              >
                <ExternalLink className="w-3.5 h-3.5 text-cyan-400" />
                <span className="hidden sm:inline">Open Stream</span>
              </a>
            )}

            {safeExternalUrl(toGoogleDriveDownloadUrl(downloadUrl || (!isEmbed ? videoUrl : ''))) && (
              <a
                href={safeExternalUrl(toGoogleDriveDownloadUrl(downloadUrl || (!isEmbed ? videoUrl : '')))}
                target="_blank"
                rel="noopener noreferrer"
                download
                className="flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1.5 rounded-xl bg-[#39FF88]/15 hover:bg-[#39FF88]/25 text-[#39FF88] border border-[#39FF88]/30 text-xs font-bold transition-all shadow-[0_0_15px_rgba(57,255,136,0.15)] active:scale-95"
                title="Download Video File"
              >
                <Download className="w-3.5 h-3.5 text-[#39FF88]" />
                <span className="hidden sm:inline">Download</span>
              </a>
            )}

            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] text-white/70 hover:text-white border border-white/10 transition-all shadow-sm active:scale-95 cursor-pointer"
              title="Close Player (Esc)"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Video Canvas Stage (16:9 Viewport) */}
        <div
          ref={videoStageRef}
          onMouseMove={handleMouseMove}
          className="relative w-full aspect-video bg-black flex items-center justify-center overflow-hidden"
        >
          {resolvingStream ? (
            <div className="flex flex-col items-center justify-center p-8 space-y-3.5">
              <div className="w-10 h-10 border-2 border-emerald-400/20 border-t-emerald-400 rounded-full animate-spin" />
              <p className="text-xs font-mono font-bold text-emerald-400 tracking-wider uppercase">Loading Direct Movie Stream...</p>
              <p className="text-[11px] text-white/50 text-center max-w-sm">
                Extracting clean full HD video stream to play the movie directly without website headers or ads
              </p>
            </div>
          ) : (isEmbed || (webEmbedFallback && safeExternalUrl(activePlayUrl))) ? (
            <div className="w-full h-full bg-black relative flex items-center justify-center">
              <iframe
                src={isEmbed ? embedData.url : safeExternalUrl(activePlayUrl)}
                title={title || 'Trailer / Video Stream'}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share; fullscreen"
                allowFullScreen
                referrerPolicy={embedData?.type === 'youtube' ? 'strict-origin-when-cross-origin' : 'no-referrer'}
              />
            </div>
          ) : activePlayUrl && !hasError ? (
            <>
              <video
                ref={videoRef}
                src={activePlayUrl}
                className="w-full h-full object-contain cursor-pointer"
                onClick={togglePlay}
                onTimeUpdate={handleTimeUpdate}
                onLoadedMetadata={handleLoadedMetadata}
                onEnded={() => {
                  setIsPlaying(false);
                  if (hasNext && onNext && autoNextEnabled) {
                    setUpNextCountdown(3);
                  }
                }}
                onError={() => setHasError(true)}
                playsInline
              />

              {/* Up Next Auto-Play Countdown Overlay */}
              {upNextCountdown !== null && hasNext && onNext && (
                <div className="absolute inset-0 z-30 bg-black/80 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center space-y-4">
                  <span className="text-xs font-mono uppercase tracking-widest text-[#F43F5E] font-bold">
                    Up Next in {upNextCountdown}s
                  </span>
                  <h4 className="text-lg sm:text-xl font-black text-white max-w-md truncate">
                    {nextLabel}
                  </h4>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setUpNextCountdown(null);
                        onNext();
                      }}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#F43F5E] hover:bg-[#e11d48] text-white text-xs font-bold shadow-lg transition-all cursor-pointer"
                    >
                      <SkipForward className="w-4 h-4 fill-current" />
                      <span>Play Now</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setUpNextCountdown(null)}
                      className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white/80 hover:text-white text-xs font-semibold transition-all cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {/* Native Controls Overlay (shown only for native video, on hover or pause) */}
              <div
                className={`
                  absolute inset-x-0 bottom-0 z-20 p-4 sm:p-5
                  bg-gradient-to-t from-black/95 via-black/60 to-transparent
                  transition-opacity duration-300
                  ${controlsVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'}
                `}
              >
                {/* Fullscreen Title Header (only in fullscreen) */}
                {isFullscreen && (
                  <div className="mb-2">
                    <h4 className="text-base sm:text-lg font-bold text-white truncate">{title}</h4>
                    {subtitle && <p className="text-xs text-white/60 truncate">{subtitle}</p>}
                  </div>
                )}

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
                    className="flex-1 h-1.5 bg-white/20 rounded-lg appearance-none cursor-pointer accent-[#6366F1] focus:outline-none"
                  />
                  <span className="text-xs text-white/70 font-mono w-10">{formatTime(duration)}</span>
                </div>

                {/* Control Buttons Row */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <button
                      onClick={togglePlay}
                      className="p-2.5 rounded-full bg-white text-black hover:bg-neutral-200 transition-transform active:scale-90"
                      title={isPlaying ? 'Pause' : 'Play'}
                    >
                      {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 ml-0.5 fill-current" />}
                    </button>

                    <button
                      onClick={() => { if (videoRef.current) videoRef.current.currentTime -= 10; }}
                      className="text-white/70 hover:text-white transition-colors p-1"
                      title="Rewind 10s"
                    >
                      <RotateCcw className="w-5 h-5" />
                    </button>

                    {hasNext && onNext && (
                      <button
                        type="button"
                        onClick={() => {
                          setUpNextCountdown(null);
                          onNext();
                        }}
                        className="text-white/80 hover:text-[#F43F5E] transition-colors p-1"
                        title={nextLabel}
                      >
                        <SkipForward className="w-5 h-5 fill-current" />
                      </button>
                    )}

                    <div className="flex items-center gap-2">
                      <button onClick={toggleMute} className="text-white/70 hover:text-white p-1" title={isMuted ? 'Unmute' : 'Mute'}>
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
                    {safeExternalUrl(toGoogleDriveDownloadUrl(downloadUrl || videoUrl)) && (
                      <a
                        href={safeExternalUrl(toGoogleDriveDownloadUrl(downloadUrl || videoUrl))}
                        target="_blank"
                        rel="noopener noreferrer"
                        download
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-all backdrop-blur-md"
                        title="Download Video File"
                      >
                        <Download className="w-3.5 h-3.5 text-[#39FF88]" />
                        <span className="hidden sm:inline">Download</span>
                      </a>
                    )}
                    <button
                      onClick={toggleFullscreen}
                      className="text-white/70 hover:text-white p-2 transition-colors"
                      title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
                    >
                      {isFullscreen ? <Minimize className="w-5 h-5" /> : <Maximize className="w-5 h-5" />}
                    </button>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="text-center p-8 space-y-3">
              <p className="text-lg font-bold text-white mb-1">Direct Stream Unavailable</p>
              <p className="text-sm text-white/50 max-w-md mx-auto">
                Direct in-browser decoding could not be initialized for this stream link. You can open the streaming site directly.
              </p>
              {safeExternalUrl(videoUrl) && (
                <div className="pt-2">
                  <a
                    href={safeExternalUrl(videoUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/40 text-xs font-bold transition-all shadow-md active:scale-95 cursor-pointer"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Launch Stream Player</span>
                  </a>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MediaPlayer;
