import React from 'react';
import { useLocation } from 'react-router-dom';
import { Film, X } from 'lucide-react';
import { useMusicPlayer } from '../../context/MusicPlayerContext';
import { useAuth } from '../../context/AuthContext';

const FloatingMusicPlayer = () => {
  const location = useLocation();
  const { currentTrack, isYouTube, showVideo, setShowVideo } = useMusicPlayer();
  const { user } = useAuth();
  const isAdmin = location.pathname.startsWith('/admin');
  const isAuthRoute = ['/login', '/register', '/forgot-password', '/reset-password'].includes(location.pathname);

  return (
    <>
      {/* Persistent YouTube / YouTube Music Audio Container (Always mounted in DOM) */}
      <div
        className={`fixed z-50 transition-all ${
          showVideo && isYouTube && !isAdmin && !isAuthRoute && user && currentTrack
            ? 'bottom-28 left-6 w-72 sm:w-80 h-44 sm:h-48 rounded-2xl overflow-hidden border border-white/20 shadow-2xl bg-black pointer-events-auto flex flex-col'
            : 'pointer-events-none opacity-0 -bottom-[9999px] -left-[9999px] w-64 h-40'
        }`}
      >
        {showVideo && isYouTube && !isAdmin && !isAuthRoute && user && currentTrack && (
          <div className="flex items-center justify-between px-3 py-1.5 bg-black/90 border-b border-white/10 text-white flex-shrink-0">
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
    </>
  );
};

export default FloatingMusicPlayer;
