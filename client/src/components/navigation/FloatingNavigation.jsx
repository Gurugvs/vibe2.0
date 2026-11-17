import React, { useState, useEffect, useRef } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Home,
  Film,
  Tv,
  Music,
  Gamepad2,
  MoreHorizontal,
  User,
  Bookmark,
  ListMusic,
  Clock,
  Settings,
  HelpCircle,
  X,
  ChevronUp,
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Shuffle,
  Repeat,
  Palette
} from 'lucide-react';
import { useTheme } from '../../themes/ThemeContext';
import { useMusicPlayer } from '../../context/MusicPlayerContext';
import { useAuth } from '../../context/AuthContext';

const NAV_ITEMS = [
  { path: '/movies', label: 'Movies', icon: Film, color: '#6366F1' },
  { path: '/anime', label: 'Anime', icon: Tv, color: '#F43F5E' },
  { path: '/', label: 'Home', icon: Home, color: '#FFC900' },
  { path: '/games', label: 'Games', icon: Gamepad2, color: '#22D3EE' },
  { path: '/music', label: 'Music', icon: Music, color: '#A855F7' },
];

const MENU_ITEMS = [
  { label: 'Profile', icon: User, path: '/profile' },
  { label: 'My Library', icon: Bookmark, path: '/profile' },
  { label: 'Playlists', icon: ListMusic, path: '/profile' },
  { label: 'Watch History', icon: Clock, path: '/profile' },
  { label: 'Themes', icon: Palette, path: '/profile?tab=settings' },
  { label: 'Settings', icon: Settings, path: '/profile?tab=settings' },
  { label: 'Help & Support', icon: HelpCircle, action: 'help' },
];

const FloatingNavigation = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentTheme } = useTheme();

  // Music Player Context
  const {
    currentTrack,
    isPlaying,
    isYouTube,
    showVideo,
    setShowVideo,
    currentTime,
    duration,
    volume,
    setVolume,
    isMuted,
    toggleMute,
    isShuffle,
    toggleShuffle,
    isRepeat,
    toggleRepeat,
    togglePlay,
    handleNext,
    handlePrev,
    seek,
    queue,
    playTrack
  } = useMusicPlayer();

  const [isVisible, setIsVisible] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [hoveredPath, setHoveredPath] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [musicExpanded, setMusicExpanded] = useState(false);
  const [showQueue, setShowQueue] = useState(false);

  const dockRef = useRef(null);
  const menuRef = useRef(null);
  const musicCardRef = useRef(null);
  const lastScrollY = useRef(0);
  const hideTimeoutRef = useRef(null);

  const { user } = useAuth();
  // Suppress dock if inside admin dashboard or for unauthenticated visitors on auth pages
  const isAdmin = location.pathname.startsWith('/admin');
  const isAuthRoute = ['/login', '/register', '/forgot-password', '/reset-password', '/dock-preview'].includes(location.pathname);

  // Close overflow menu and expanded music drawer when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
      if (musicCardRef.current && !musicCardRef.current.contains(e.target) && !dockRef.current?.contains(e.target)) {
        setMusicExpanded(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Auto-hide behavior on scroll down, reveal on scroll up
  useEffect(() => {
    if (isAdmin) return;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      // Keep dock visible if hovered, music expanded, or menu is open
      if (isHovered || menuOpen || musicExpanded) {
        setIsVisible(true);
        return;
      }

      // Hide on scroll down past 150px, reveal on scroll up
      if (currentScrollY > lastScrollY.current && currentScrollY > 150) {
        setIsVisible(false);
      } else {
        setIsVisible(true);
      }

      lastScrollY.current = currentScrollY;

      // Inactivity auto-hide after 6 seconds on desktop unless hovered/menu open
      clearTimeout(hideTimeoutRef.current);
      hideTimeoutRef.current = setTimeout(() => {
        if (!isHovered && !menuOpen && !musicExpanded && window.scrollY > 300) {
          setIsVisible(false);
        }
      }, 6000);
    };

    const handleMouseMove = (e) => {
      // Reveal dock when mouse approaches bottom 90px
      if (window.innerHeight - e.clientY < 90) {
        setIsVisible(true);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('mousemove', handleMouseMove);
      clearTimeout(hideTimeoutRef.current);
    };
  }, [isHovered, menuOpen, musicExpanded, isAdmin]);

  if (isAdmin || !user || isAuthRoute) return null;

  const formatTime = (secs) => {
    if (isNaN(secs)) return '0:00';
    const m = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  // Active item lookup
  const activeItem = NAV_ITEMS.find((item) =>
    item.path === '/'
      ? location.pathname === '/'
      : location.pathname.startsWith(item.path)
  ) || NAV_ITEMS.find((item) => item.path === '/') || NAV_ITEMS[0];

  return (
    <>
      {/* Invisible Hover Trigger Zone at bottom-left */}
      <div
        className="fixed bottom-0 left-0 w-96 h-10 z-30 pointer-events-auto"
        onMouseEnter={() => setIsVisible(true)}
      />

      {/* UNIFIED DYNAMIC ISLAND DOCK (MERGED MUSIC PLAYER + NAVIGATION ON BOTTOM-LEFT) */}
      <div className="fixed bottom-4 sm:bottom-6 left-4 sm:left-6 flex items-center pointer-events-none z-40 max-w-[calc(100vw-32px)]">
        <AnimatePresence>
          {isVisible && (
            <motion.nav
              ref={dockRef}
              initial={{ y: 50, opacity: 0, scale: 0.95 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 50, opacity: 0, scale: 0.95 }}
              transition={{
                duration: 0.45,
                ease: [0.16, 1, 0.3, 1]
              }}
              onMouseEnter={() => { setIsHovered(true); setIsVisible(true); }}
              onMouseLeave={() => { setIsHovered(false); setHoveredPath(null); }}
              className="relative pointer-events-auto select-none"
            >
              {/* Ambient Glowing Halo Behind the Island */}
              <motion.div
                animate={{
                  opacity: isHovered || isPlaying ? 0.35 : 0.2,
                  scale: isHovered ? 1.05 : 1
                }}
                transition={{
                  duration: 0.5,
                  ease: [0.16, 1, 0.3, 1]
                }}
                className={`absolute -inset-1.5 ${musicExpanded && currentTrack ? 'rounded-3xl' : 'rounded-full'} blur-xl pointer-events-none transition-colors duration-500`}
                style={{ backgroundColor: activeItem.color || '#FFC900' }}
              />

              {/* UNIFIED DYNAMIC ISLAND CAPSULE (MERGED PLAYER + NAVIGATION IN ONE BAR) */}
              <motion.div
                layout
                transition={{
                  layout: { type: 'spring', stiffness: 320, damping: 28, mass: 0.8 }
                }}
                className={`
                  relative flex flex-col
                  bg-[#000000]/92 backdrop-blur-3xl
                  border border-white/15
                  shadow-[0_20px_50px_rgba(0,0,0,0.85)]
                  max-w-full
                  ${
                    musicExpanded && currentTrack
                      ? 'rounded-3xl w-[500px] sm:w-[540px] max-w-[calc(100vw-2rem)] p-3.5 sm:p-4 liquid-glass-living'
                      : 'rounded-full inline-flex p-1.5 sm:p-2'
                  }
                `}
              >
                {/* Specular Liquid Glass Top Highlight Ridge */}
                <div className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-white/35 to-transparent pointer-events-none rounded-full" />

                {/* Animated Living Liquid Glass Background Layer when expanded */}
                {musicExpanded && currentTrack && (
                  <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl -z-10">
                    <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-[#A855F7]/35 blur-3xl animate-liquid-blob-1" />
                    <div className="absolute -bottom-16 -left-12 w-52 h-52 rounded-full bg-[#FFC900]/25 blur-3xl animate-liquid-blob-2" />
                    <div className="absolute top-1/3 left-1/4 w-36 h-36 rounded-full bg-[#F43F5E]/20 blur-2xl animate-liquid-blob-3" />
                    <div className="absolute inset-0 w-1/2 h-full bg-gradient-to-r from-transparent via-white/10 to-transparent animate-glass-sheen" />
                  </div>
                )}

                {/* UPPER SECTION: FULL MUSIC PLAYER (MERGED INSIDE THE BAR) */}
                <AnimatePresence>
                  {musicExpanded && currentTrack && (
                    <motion.div
                      ref={musicCardRef}
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ type: 'spring', stiffness: 350, damping: 28 }}
                      className="w-full text-white space-y-3.5 pb-2"
                    >
                      {/* Header */}
                      <div className="flex items-center justify-between pb-1 border-b border-white/10">
                        <span className="text-[11px] font-bold text-white/60 tracking-wider uppercase flex items-center gap-1.5">
                          <Music className="w-3.5 h-3.5 text-[#FFC900]" />
                          <span>Now Playing</span>
                        </span>
                        <div className="flex items-center gap-1.5">
                          {isYouTube && (
                            <button
                              onClick={() => setShowVideo(!showVideo)}
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold font-mono transition-colors border flex items-center gap-1 ${
                                showVideo
                                  ? 'bg-red-600 text-white border-red-500'
                                  : 'bg-red-600/20 text-red-400 border-red-500/30 hover:bg-red-600/30'
                              }`}
                              title="Toggle Video Player"
                            >
                              <Film className="w-3 h-3" />
                              <span>{showVideo ? 'Hide Video' : 'Video'}</span>
                            </button>
                          )}
                          <button
                            onClick={() => setMusicExpanded(false)}
                            className="p-1 rounded-lg text-white/50 hover:text-white hover:bg-white/10"
                            title="Collapse Player"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Cover Art & Track Title */}
                      <div className="flex items-center gap-3">
                        <img
                          src={currentTrack.coverUrl}
                          alt={currentTrack.title}
                          className="w-14 h-14 rounded-2xl object-cover bg-neutral-900 border border-white/10 shadow"
                        />
                        <div className="min-w-0 flex-1">
                          <h4 className="text-sm font-bold text-white truncate">{currentTrack.title}</h4>
                          <p className="text-xs text-white/60 truncate">{currentTrack.artist}</p>
                          <p className="text-[10px] text-white/40 truncate mt-0.5">{currentTrack.album || 'Single'}</p>
                        </div>
                      </div>

                      {/* Scrubber Progress Bar */}
                      <div className="space-y-1">
                        <div
                          onClick={(e) => {
                            const rect = e.currentTarget.getBoundingClientRect();
                            const ratio = (e.clientX - rect.left) / rect.width;
                            seek(ratio * duration);
                          }}
                          className="w-full h-1.5 bg-white/20 rounded-full cursor-pointer relative overflow-hidden group"
                        >
                          <div
                            className="h-full bg-[#FFC900] rounded-full transition-all"
                            style={{ width: `${progressPercent}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-[10px] font-mono text-white/50">
                          <span>{formatTime(currentTime)}</span>
                          <span>{formatTime(duration)}</span>
                        </div>
                      </div>

                      {/* Full Playback Controls */}
                      <div className="flex items-center justify-between pt-1">
                        <button
                          onClick={toggleShuffle}
                          className={`p-1.5 rounded-lg transition-colors ${isShuffle ? 'text-[#FFC900]' : 'text-white/40 hover:text-white'}`}
                          title="Shuffle"
                        >
                          <Shuffle className="w-4 h-4" />
                        </button>

                        <div className="flex items-center gap-3">
                          <button
                            onClick={handlePrev}
                            className="p-2 text-white/80 hover:text-white transition-transform active:scale-90"
                            title="Previous"
                          >
                            <SkipBack className="w-4 h-4 fill-current" />
                          </button>

                          <button
                            onClick={togglePlay}
                            className="w-10 h-10 rounded-full bg-[#FFC900] text-black hover:bg-[#ffd429] flex items-center justify-center transition-transform active:scale-95 shadow-glow"
                          >
                            {isPlaying ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 ml-0.5 fill-current" />}
                          </button>

                          <button
                            onClick={handleNext}
                            className="p-2 text-white/80 hover:text-white transition-transform active:scale-90"
                            title="Next"
                          >
                            <SkipForward className="w-4 h-4 fill-current" />
                          </button>
                        </div>

                        <button
                          onClick={toggleRepeat}
                          className={`p-1.5 rounded-lg transition-colors ${isRepeat ? 'text-[#FFC900]' : 'text-white/40 hover:text-white'}`}
                          title="Repeat"
                        >
                          <Repeat className="w-4 h-4" />
                        </button>
                      </div>

                      {/* Volume & Queue row */}
                      <div className="flex items-center justify-between pt-2 border-t border-white/10">
                        <div className="flex items-center gap-2">
                          <button onClick={toggleMute} className="text-white/60 hover:text-white">
                            {isMuted || volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                          </button>
                          <input
                            type="range"
                            min="0"
                            max="1"
                            step="0.05"
                            value={isMuted ? 0 : volume}
                            onChange={(e) => setVolume(parseFloat(e.target.value))}
                            className="w-20 h-1 bg-white/20 rounded-lg appearance-none cursor-pointer accent-[#FFC900]"
                          />
                        </div>

                        <button
                          onClick={() => setShowQueue(!showQueue)}
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${showQueue ? 'bg-[#FFC900] text-black' : 'bg-white/10 text-white/80 hover:text-white'}`}
                        >
                          <ListMusic className="w-3.5 h-3.5" />
                          <span>Queue ({queue.length})</span>
                        </button>
                      </div>

                      {/* Queue List View inside Drawer */}
                      {showQueue && (
                        <div className="pt-2 border-t border-white/10 max-h-40 overflow-y-auto space-y-1.5 pr-1">
                          {queue.map((t, idx) => (
                            <div
                              key={`${t._id}-${idx}`}
                              onClick={() => playTrack(t)}
                              className={`flex items-center gap-2 p-1.5 rounded-xl cursor-pointer text-xs ${t._id === currentTrack._id ? 'bg-[#FFC900]/20 text-[#FFC900]' : 'hover:bg-white/5 text-white/70'}`}
                            >
                              <img src={t.coverUrl} alt="" className="w-6 h-6 rounded-md object-cover" />
                              <span className="truncate flex-1 font-semibold">{t.title}</span>
                              <span className="text-[10px] font-mono opacity-60">{t.duration}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Seamless Glass Divider when expanded */}
                {musicExpanded && currentTrack && (
                  <div className="w-full h-px bg-white/15 my-2" />
                )}

                {/* LOWER / PRIMARY SECTION: NAVIGATION TABS & MINI PLAYER */}
                <div className="flex items-center justify-between gap-1 sm:gap-1.5 w-full">
                  <div className={`flex items-center gap-1 sm:gap-1.5 ${musicExpanded ? 'flex-1 justify-between min-w-0' : ''}`}>
                    {NAV_ITEMS.map((item) => {
                      const Icon = item.icon;
                      const isActive = item.path === '/'
                        ? location.pathname === '/'
                        : location.pathname.startsWith(item.path);

                      return (
                        <NavLink
                          key={item.path}
                          to={item.path}
                          title={item.label}
                          onMouseEnter={() => setHoveredPath(item.path)}
                          className={`
                            relative flex items-center justify-center rounded-full select-none group
                            transition-all duration-300
                            ${
                              musicExpanded
                                ? 'flex-1 min-w-0 py-1.5 px-2 sm:px-3 gap-1 sm:gap-1.5 text-xs sm:text-sm font-semibold'
                                : isHovered
                                ? 'gap-1.5 px-2.5 sm:px-3.5 py-1.5 text-xs sm:text-sm font-semibold'
                                : 'w-8 h-8 sm:w-9 sm:h-9 p-0'
                            }
                          `}
                        >
                          {/* Active Capsule with Smooth Spring Glide */}
                          {isActive && (
                            <motion.div
                              layoutId="dynamicIslandActivePill"
                              transition={{
                                type: 'spring',
                                stiffness: 340,
                                damping: 30,
                                mass: 0.8
                              }}
                              className="absolute inset-0 rounded-full shadow-md"
                              style={{
                                backgroundColor: item.color,
                                boxShadow: `0 0 16px ${item.color}80, inset 0 1px 1px rgba(255, 255, 255, 0.4)`
                              }}
                            />
                          )}

                          {/* Inactive Hover Indicator */}
                          {hoveredPath === item.path && !isActive && (
                            <motion.div
                              layoutId="dynamicIslandHoverPill"
                              transition={{
                                type: 'spring',
                                stiffness: 340,
                                damping: 30,
                                mass: 0.8
                              }}
                              className="absolute inset-0 rounded-full bg-white/10"
                            />
                          )}

                          {/* Minimal Icon with Scale */}
                          <motion.div
                            whileHover={{ scale: 1.15 }}
                            whileTap={{ scale: 0.92 }}
                            transition={{ type: 'spring', stiffness: 350, damping: 25 }}
                            className="relative z-10 flex items-center justify-center flex-shrink-0"
                          >
                            <Icon
                              className="w-4 h-4 transition-colors duration-200"
                              style={{
                                color: isActive
                                  ? '#08090B'
                                  : hoveredPath === item.path
                                  ? '#FFFFFF'
                                  : 'rgba(255, 255, 255, 0.75)'
                              }}
                            />
                          </motion.div>

                          {/* Text Label: Always visible in expanded player; in collapsed mode visible only on hover */}
                          {(musicExpanded || isHovered) && (
                            <motion.span
                              initial={{ opacity: 0, width: 0 }}
                              animate={{ opacity: 1, width: 'auto' }}
                              exit={{ opacity: 0, width: 0 }}
                              transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                              className={`relative z-10 text-xs sm:text-sm whitespace-nowrap truncate ${
                                isActive
                                  ? 'font-black text-[#08090B]'
                                  : 'font-semibold text-white/75 group-hover:text-white'
                              }`}
                              style={{
                                color: isActive
                                  ? '#08090B'
                                  : hoveredPath === item.path
                                  ? '#FFFFFF'
                                  : 'rgba(255, 255, 255, 0.75)'
                              }}
                            >
                              {item.label}
                            </motion.span>
                          )}
                        </NavLink>
                      );
                    })}
                  </div>

                  {/* 5b. INTEGRATED NOW PLAYING MINI CONTROLS (ONLY WHEN NOT EXPANDED) */}
                  <AnimatePresence>
                    {currentTrack && !musicExpanded && (
                      <motion.div
                        layout
                        initial={{ opacity: 0, scale: 0.85, x: 15, width: 0 }}
                        animate={{ opacity: 1, scale: 1, x: 0, width: 'auto' }}
                        exit={{ opacity: 0, scale: 0.85, x: 15, width: 0 }}
                        transition={{ type: 'spring', stiffness: 340, damping: 28 }}
                        className="flex items-center gap-1.5 sm:gap-2 pl-1 pr-1 flex-shrink-0 overflow-hidden"
                      >
                        {/* Seamless Glass Divider */}
                        <div className="w-px h-6 bg-white/20 mx-0.5 sm:mx-1 flex-shrink-0" />

                        {/* Mini Album Cover with Equalizer Pulse */}
                        <div
                          onClick={() => setMusicExpanded(true)}
                          className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-full overflow-hidden flex-shrink-0 bg-neutral-900 border border-white/20 cursor-pointer shadow-md group"
                          title={`Now Playing: ${currentTrack.title} — ${currentTrack.artist} (Click to expand)`}
                        >
                          <img
                            src={currentTrack.coverUrl}
                            alt={currentTrack.title}
                            className={`w-full h-full object-cover transition-transform duration-500 ${isPlaying ? 'group-hover:scale-110' : ''}`}
                          />
                          {isPlaying && (
                            <div className="absolute inset-0 bg-black/40 flex items-center justify-center gap-0.5">
                              <span className="w-0.5 h-3 bg-[#A855F7] animate-eq-1 rounded-full" />
                              <span className="w-0.5 h-3 bg-[#A855F7] animate-eq-2 rounded-full" />
                              <span className="w-0.5 h-3 bg-[#A855F7] animate-eq-3 rounded-full" />
                            </div>
                          )}
                        </div>

                        {/* Track Details & Quick Controls only expand when mouse moves in (isHovered) */}
                        <AnimatePresence>
                          {isHovered && (
                            <motion.div
                              initial={{ opacity: 0, width: 0 }}
                              animate={{ opacity: 1, width: 'auto' }}
                              exit={{ opacity: 0, width: 0 }}
                              transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                              className="flex items-center gap-1.5 overflow-hidden"
                            >
                              {/* Track Title & Artist (Click to expand) */}
                              <div
                                onClick={() => setMusicExpanded(true)}
                                className="min-w-0 max-w-[80px] xs:max-w-[110px] sm:max-w-[140px] cursor-pointer text-left select-none"
                                title="Click to view full player controls"
                              >
                                <p className="text-xs font-bold text-white truncate hover:text-[#A855F7] transition-colors leading-tight">
                                  {currentTrack.title}
                                </p>
                                <div className="flex items-center gap-1 mt-0.5">
                                  <p className="text-[10px] text-white/50 truncate">
                                    {currentTrack.artist}
                                  </p>
                                  {isYouTube && (
                                    <span className="px-1 py-0.2 rounded text-[8px] font-bold font-mono bg-red-600/30 text-red-400 border border-red-500/30 flex-shrink-0">
                                      YT
                                    </span>
                                  )}
                                </div>
                              </div>

                              {/* Quick Compact Controls */}
                              <div className="flex items-center gap-1">
                                <motion.button
                                  whileTap={{ scale: 0.88 }}
                                  onClick={togglePlay}
                                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white text-black hover:bg-neutral-200 flex items-center justify-center transition-transform shadow-md"
                                  aria-label={isPlaying ? 'Pause' : 'Play'}
                                >
                                  {isPlaying ? (
                                    <Pause className="w-3.5 h-3.5 fill-current" />
                                  ) : (
                                    <Play className="w-3.5 h-3.5 ml-0.5 fill-current" />
                                  )}
                                </motion.button>

                                <motion.button
                                  whileTap={{ scale: 0.88 }}
                                  onClick={handleNext}
                                  className="p-1 text-white/60 hover:text-white transition-colors hidden xs:block sm:block"
                                  title="Next Track"
                                >
                                  <SkipForward className="w-3.5 h-3.5 fill-current" />
                                </motion.button>

                                <button
                                  onClick={() => setMusicExpanded(true)}
                                  className="p-1 text-white/50 hover:text-white transition-colors"
                                  title="Expand Player Controls"
                                >
                                  <ChevronUp className="w-3.5 h-3.5 text-[#A855F7]" />
                                </button>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* 3. THREE-DOT OVERFLOW MENU (⋯) */}
                  <div className="relative flex-shrink-0" ref={menuRef}>
                    <motion.button
                      whileHover={{ scale: 1.08 }}
                      whileTap={{ scale: 0.92 }}
                      onClick={() => setMenuOpen(!menuOpen)}
                      className={`
                        relative flex items-center justify-center
                        w-8 h-8 rounded-full
                        transition-all duration-200
                        ${menuOpen ? 'bg-white text-black' : 'text-white/70 hover:text-white hover:bg-white/10'}
                      `}
                      aria-label="More Navigation Options"
                    >
                      <MoreHorizontal className="w-4 h-4" />
                    </motion.button>

                    {/* Three-Dot Floating Glass Dropdown Menu */}
                    <AnimatePresence>
                      {menuOpen && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.9, y: 10 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.9, y: 10 }}
                          transition={{
                            type: 'spring',
                            stiffness: 420,
                            damping: 28
                          }}
                          className="
                            absolute bottom-full right-0 mb-3
                            w-52 p-2 rounded-2xl
                            bg-[#000000]/95 backdrop-blur-3xl
                            border border-white/15
                            shadow-[0_20px_50px_rgba(0,0,0,0.85)]
                            z-50
                          "
                        >
                          <div className="text-[10px] font-bold tracking-wider text-white/40 uppercase px-3 py-1.5 border-b border-white/10 mb-1">
                            Navigation Menu
                          </div>

                          <div className="space-y-0.5">
                            {MENU_ITEMS.map((menuItem) => {
                              const MenuIcon = menuItem.icon;

                              return (
                                <button
                                  key={menuItem.label}
                                  onClick={() => {
                                    setMenuOpen(false);
                                    if (menuItem.action === 'help') {
                                      setHelpOpen(true);
                                    } else if (menuItem.path) {
                                      navigate(menuItem.path);
                                    }
                                  }}
                                  className="
                                    w-full flex items-center gap-3 px-3 py-2 rounded-xl
                                    text-xs font-medium text-white/80 hover:text-white
                                    hover:bg-white/10 active:scale-95 transition-all text-left group
                                  "
                                >
                                  <MenuIcon className="w-4 h-4 text-white/60 group-hover:text-[#FFC900] transition-colors" />
                                  <span>{menuItem.label}</span>
                                </button>
                              );
                            })}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              </motion.div>
            </motion.nav>
          )}
        </AnimatePresence>
      </div>

      {/* Floating reveal button when hidden on mobile */}
      <div className="fixed bottom-4 left-4 flex pointer-events-none z-40">
        <AnimatePresence>
          {!isVisible && (
            <motion.button
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setIsVisible(true)}
              className="pointer-events-auto p-3 rounded-full bg-black/95 text-[#FFC900] hover:text-white shadow-2xl border border-white/20"
              aria-label="Reveal Dock"
            >
              <ChevronUp className="w-5 h-5" />
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      {/* HELP & SUPPORT FLOATING MODAL */}
      <AnimatePresence>
        {helpOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
            <div className="fixed inset-0" onClick={() => setHelpOpen(false)} />
            <motion.div
              initial={{ scale: 0.92, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.92, opacity: 0, y: 20 }}
              transition={{ type: 'spring', stiffness: 400, damping: 28 }}
              className="relative w-full max-w-md bg-[#000000]/95 backdrop-blur-3xl rounded-3xl p-6 border border-white/15 shadow-2xl z-10 space-y-4"
            >
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-[#FFC900]" />
                  <h3 className="text-base font-bold text-white">Help & Support</h3>
                </div>
                <button
                  onClick={() => setHelpOpen(false)}
                  className="p-1 rounded-lg text-white/50 hover:text-white hover:bg-white/10"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-3 text-xs sm:text-sm text-white/70 leading-relaxed">
                <p>
                  Welcome to <strong className="text-white">VIBE</strong> — One platform. Every vibe.
                </p>
                <div className="p-3 rounded-2xl bg-white/5 border border-white/10 space-y-1.5">
                  <p className="font-bold text-white">Quick Keyboard Shortcuts:</p>
                  <ul className="list-disc pl-4 space-y-1 text-white/60">
                    <li><kbd className="px-1.5 py-0.5 rounded bg-black border border-white/20 text-white font-mono text-[10px]">F11</kbd> — Enter / Exit Fullscreen</li>
                    <li><kbd className="px-1.5 py-0.5 rounded bg-black border border-white/20 text-white font-mono text-[10px]">Space</kbd> — Play / Pause active media</li>
                    <li>Scroll down to auto-close bars, scroll up to reveal</li>
                  </ul>
                </div>
                <p className="text-[11px] text-white/40">
                  For support inquiries or administrator access, contact admin@vibe.io.
                </p>
              </div>

              <button
                onClick={() => setHelpOpen(false)}
                className="w-full py-2.5 rounded-xl bg-[#FFC900] text-[#08090B] font-bold text-xs hover:bg-[#ffd429] transition-all"
              >
                Close
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default FloatingNavigation;
