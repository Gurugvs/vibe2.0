import React, { createContext, useContext, useState, useRef, useEffect } from 'react';
import API from '../services/api';

const MusicPlayerContext = createContext();

// Helper to extract YouTube video ID from any YouTube or YouTube Music URL
export const getYouTubeMusicId = (url) => {
  if (!url || typeof url !== 'string') return null;
  const str = url.trim();
  const match = str.match(/(?:music\.youtube\.com\/watch\?.*v=|youtube\.com\/(?:watch\?.*v=|embed\/|v\/|shorts\/)|youtu\.be\/)([\w-]{11})/i);
  return match ? match[1] : null;
};

// Helper to extract YouTube playlist ID from any YouTube or YouTube Music URL
export const getYouTubePlaylistId = (url) => {
  if (!url || typeof url !== 'string') return null;
  const match = url.trim().match(/[?&]list=([a-zA-Z0-9_-]+)/i);
  return match ? match[1] : null;
};

// Dynamic YouTube IFrame API Loader
const loadYouTubeApi = () => {
  if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
  return new Promise((resolve) => {
    if (!document.getElementById('yt-iframe-api')) {
      const script = document.createElement('script');
      script.id = 'yt-iframe-api';
      script.src = 'https://www.youtube.com/iframe_api';
      document.head.appendChild(script);
    }
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      if (typeof prev === 'function') prev();
      resolve(window.YT);
    };
    const check = setInterval(() => {
      if (window.YT && window.YT.Player) {
        clearInterval(check);
        resolve(window.YT);
      }
    }, 100);
  });
};

export const MusicPlayerProvider = ({ children }) => {
  const [currentTrack, setCurrentTrack] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isYouTube, setIsYouTube] = useState(false);
  const [showVideo, setShowVideo] = useState(false);
  const [queue, setQueue] = useState([]);
  const [queueIndex, setQueueIndex] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [isShuffle, setIsShuffle] = useState(false);
  const [isRepeat, setIsRepeat] = useState(false);

  const audioRef = useRef(new Audio());
  const ytPlayerRef = useRef(null);
  const isRepeatRef = useRef(isRepeat);
  const handleNextRef = useRef(null);

  useEffect(() => {
    isRepeatRef.current = isRepeat;
  }, [isRepeat]);

  // Native HTML5 Audio event listeners
  useEffect(() => {
    const audio = audioRef.current;
    audio.volume = volume;

    const handleTimeUpdate = () => {
      if (!isYouTube) setCurrentTime(audio.currentTime);
    };
    const handleLoadedMetadata = () => {
      if (!isYouTube) setDuration(audio.duration || 0);
    };
    const handleEnded = () => {
      if (isRepeat) {
        audio.currentTime = 0;
        audio.play().catch(() => {});
      } else {
        handleNext();
      }
    };
    const handleError = (e) => {
      if (!isYouTube) {
        console.warn('[VIBE Music Player Error]', e);
        setIsPlaying(false);
      }
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('loadedmetadata', handleLoadedMetadata);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
    };
  }, [isRepeat, queueIndex, queue, isShuffle, isYouTube]);

  // YouTube audio playback time synchronizer
  useEffect(() => {
    if (!isYouTube || !isPlaying) return;
    const timer = setInterval(() => {
      if (ytPlayerRef.current && typeof ytPlayerRef.current.getCurrentTime === 'function') {
        try {
          const cur = ytPlayerRef.current.getCurrentTime() || 0;
          const dur = ytPlayerRef.current.getDuration() || 0;
          setCurrentTime(cur);
          if (dur > 0) setDuration(dur);
        } catch (e) {}
      }
    }, 400);
    return () => clearInterval(timer);
  }, [isYouTube, isPlaying]);

  const playTrack = (track, newQueue = null) => {
    if (!track) return;
    const audio = audioRef.current;

    if (newQueue && newQueue.length > 0) {
      setQueue(newQueue);
      const index = track._id ? newQueue.findIndex(t => t._id === track._id) : 0;
      setQueueIndex(index !== -1 ? index : 0);
    } else {
      const existingIndex = track._id ? queue.findIndex(t => t._id === track._id) : -1;
      if (existingIndex !== -1) {
        setQueueIndex(existingIndex);
      } else {
        setQueue(prev => [...prev, track]);
        setQueueIndex(queue.length);
      }
    }

    setCurrentTrack(track);

    // Register play on backend if track has _id
    if (track._id) {
      API.get(`/music/songs/${track._id}`).catch(() => {});
    }

    const ytId = getYouTubeMusicId(track.audioUrl);
    const ytPlaylistId = getYouTubePlaylistId(track.audioUrl);

    if (ytId || ytPlaylistId) {
      // Pause native HTML5 audio when switching to YouTube stream
      audio.pause();
      setIsYouTube(true);

      const startYT = (YT) => {
        if (ytPlayerRef.current && typeof ytPlayerRef.current.loadVideoById === 'function') {
          try {
            if (ytPlaylistId && !ytId) {
              ytPlayerRef.current.loadPlaylist({ list: ytPlaylistId, listType: 'playlist' });
            } else {
              ytPlayerRef.current.loadVideoById(ytId);
            }
            ytPlayerRef.current.setVolume(volume * 100);
            ytPlayerRef.current.playVideo();
            setIsPlaying(true);
          } catch (e) {
            console.warn('[YT loadVideo error]', e);
          }
        } else {
          try {
            const playerConfig = {
              playerVars: {
                autoplay: 1,
                controls: 0,
                disablekb: 1,
                enablejsapi: 1,
                fs: 0,
                modestbranding: 1,
                rel: 0,
                origin: window.location.origin
              },
              events: {
                onReady: (e) => {
                  e.target.setVolume(volume * 100);
                  if (ytPlaylistId && !ytId) {
                    e.target.loadPlaylist({ list: ytPlaylistId, listType: 'playlist' });
                  } else {
                    e.target.playVideo();
                  }
                  setIsPlaying(true);
                },
                onStateChange: (e) => {
                  if (e.data === 1) {
                    setIsPlaying(true);
                  } else if (e.data === 2) {
                    setIsPlaying(false);
                  } else if (e.data === 0) {
                    if (isRepeatRef.current) {
                      e.target.seekTo(0, true);
                      e.target.playVideo();
                    } else if (handleNextRef.current) {
                      handleNextRef.current();
                    }
                  }
                },
                onError: (e) => {
                  console.warn('[YouTube Music Playback Error]', e);
                  setIsPlaying(false);
                }
              }
            };

            if (ytPlaylistId && !ytId) {
              playerConfig.playerVars.listType = 'playlist';
              playerConfig.playerVars.list = ytPlaylistId;
            } else if (ytId) {
              playerConfig.videoId = ytId;
            }

            ytPlayerRef.current = new YT.Player('vibe-yt-music-player', playerConfig);
          } catch (err) {
            console.warn('[Failed to instantiate YT Player]', err);
          }
        }
      };

      loadYouTubeApi().then(startYT);
    } else {
      // Native audio stream (.mp3 / direct audio)
      if (ytPlayerRef.current && typeof ytPlayerRef.current.pauseVideo === 'function') {
        try {
          ytPlayerRef.current.pauseVideo();
        } catch (e) {}
      }
      setIsYouTube(false);

      if (audio.src !== track.audioUrl) {
        audio.src = track.audioUrl;
        audio.load();
      }

      audio.play().then(() => {
        setIsPlaying(true);
      }).catch(err => {
        console.warn('[Audio Play Auto Blocked or Failed]', err);
        setIsPlaying(false);
      });
    }
  };

  const togglePlay = () => {
    if (!currentTrack) return;
    if (isYouTube) {
      if (!ytPlayerRef.current) return;
      if (isPlaying) {
        ytPlayerRef.current.pauseVideo();
        setIsPlaying(false);
      } else {
        ytPlayerRef.current.playVideo();
        setIsPlaying(true);
      }
    } else {
      const audio = audioRef.current;
      if (isPlaying) {
        audio.pause();
        setIsPlaying(false);
      } else {
        audio.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
      }
    }
  };

  const handleNext = () => {
    if (queue.length === 0) return;
    let nextIdx;
    if (isShuffle) {
      nextIdx = Math.floor(Math.random() * queue.length);
    } else {
      nextIdx = (queueIndex + 1) % queue.length;
    }
    setQueueIndex(nextIdx);
    playTrack(queue[nextIdx]);
  };
  handleNextRef.current = handleNext;

  const handlePrev = () => {
    if (queue.length === 0) return;
    const prevIdx = (queueIndex - 1 + queue.length) % queue.length;
    setQueueIndex(prevIdx);
    playTrack(queue[prevIdx]);
  };

  const seek = (time) => {
    if (isYouTube) {
      if (ytPlayerRef.current && typeof ytPlayerRef.current.seekTo === 'function') {
        ytPlayerRef.current.seekTo(time, true);
        setCurrentTime(time);
      }
    } else {
      const audio = audioRef.current;
      audio.currentTime = time;
      setCurrentTime(time);
    }
  };

  const setVolume = (val) => {
    const clamped = Math.max(0, Math.min(1, val));
    setVolumeState(clamped);
    audioRef.current.volume = clamped;
    if (ytPlayerRef.current && typeof ytPlayerRef.current.setVolume === 'function') {
      ytPlayerRef.current.setVolume(clamped * 100);
    }
    setIsMuted(clamped === 0);
  };

  const toggleMute = () => {
    if (isMuted) {
      audioRef.current.volume = volume || 0.8;
      if (ytPlayerRef.current && typeof ytPlayerRef.current.unMute === 'function') {
        ytPlayerRef.current.unMute();
        ytPlayerRef.current.setVolume((volume || 0.8) * 100);
      }
      setIsMuted(false);
    } else {
      audioRef.current.volume = 0;
      if (ytPlayerRef.current && typeof ytPlayerRef.current.mute === 'function') {
        ytPlayerRef.current.mute();
      }
      setIsMuted(true);
    }
  };

  const toggleShuffle = () => setIsShuffle(prev => !prev);
  const toggleRepeat = () => setIsRepeat(prev => !prev);

  return (
    <MusicPlayerContext.Provider value={{
      currentTrack,
      isPlaying,
      isYouTube,
      showVideo,
      setShowVideo,
      queue,
      queueIndex,
      isExpanded,
      setIsExpanded,
      currentTime,
      duration,
      volume,
      isMuted,
      isShuffle,
      isRepeat,
      playTrack,
      togglePlay,
      handleNext,
      handlePrev,
      seek,
      setVolume,
      toggleMute,
      toggleShuffle,
      toggleRepeat
    }}>
      {children}
    </MusicPlayerContext.Provider>
  );
};

export const useMusicPlayer = () => useContext(MusicPlayerContext);
