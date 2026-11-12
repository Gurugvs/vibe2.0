import React, { useState, useEffect, useRef } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, Film, Tv, Music, Gamepad2, ChevronUp, ChevronRight, Volume2 } from 'lucide-react';
import { useTheme } from '../../themes/ThemeContext';
import { useMusicPlayer } from '../../context/MusicPlayerContext';

const NAV_ITEMS = [
  { path: '/', label: 'Home', icon: Home, accent: '#FFC900', textColor: '#08090B' },
  { path: '/movies', label: 'Movies', icon: Film, accent: '#D21319', textColor: '#FFFFFF' },
  { path: '/anime', label: 'Anime', icon: Tv, accent: '#D41514', textColor: '#FFFFFF' },
  { path: '/music', label: 'Music', icon: Music, accent: '#E10600', textColor: '#FFFFFF' },
  { path: '/games', label: 'Games', icon: Gamepad2, accent: '#A31C1B', textColor: '#FFFFFF' },
];

const FloatingNavigation = () => {
  const location = useLocation();
  const { currentTheme } = useTheme();
  const { currentTrack, isPlaying } = useMusicPlayer();

  const [isVisible, setIsVisible] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [hoveredPath, setHoveredPath] = useState(null);
  const [isCompact, setIsCompact] = useState(false);

  const lastScrollY = useRef(0);
  const hideTimeoutRef = useRef(null);

  // If in admin dashboard, suppress consumer dock
  const isAdmin = location.pathname.startsWith('/admin');

  useEffect(() => {
    if (isAdmin) return;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (isHovered) {
        setIsVisible(true);
        return;
      }

      // Compact island when scrolling down past 120px, expand when near top
      if (currentScrollY > 120) {
        setIsCompact(true);
      } else {
        setIsCompact(false);
      }

      // Inactivity hide after 6 seconds on desktop unless hovered
      clearTimeout(hideTimeoutRef.current);
      hideTimeoutRef.current = setTimeout(() => {
        if (!isHovered && window.scrollY > 300) {
          setIsVisible(false);
        }
      }, 6000);

      lastScrollY.current = currentScrollY;
    };

    const handleMouseMove = (e) => {
      // Reveal dock when mouse approaches bottom-left 90px of screen
      if (window.innerHeight - e.clientY < 90 && e.clientX < 450) {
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
  }, [isHovered, isAdmin]);

  if (isAdmin) return null;

  // Determine current active item
  const activeItem = NAV_ITEMS.find((item) =>
    item.path === '/'
      ? location.pathname === '/'
      : location.pathname.startsWith(item.path)
  ) || NAV_ITEMS[0];

  const ActiveIcon = activeItem.icon;

  return (
    <>
      {/* Invisible Hover Trigger Zone at bottom-left */}
      <div
        className="fixed bottom-0 left-0 w-96 h-12 z-30 pointer-events-auto"
        onMouseEnter={() => setIsVisible(true)}
      />

      {/* DYNAMIC ISLAND NAVIGATION CAPSULE */}
      <AnimatePresence>
        {isVisible && (
          <motion.nav
            layout
            initial={{ y: 60, opacity: 0, scale: 0.92 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 60, opacity: 0, scale: 0.92 }}
            transition={{
              type: 'spring',
              stiffness: 420,
              damping: 30,
              mass: 0.8
            }}
            onMouseEnter={() => { setIsHovered(true); setIsVisible(true); }}
            onMouseLeave={() => { setIsHovered(false); setHoveredPath(null); }}
            className="fixed bottom-6 left-4 sm:left-6 md:left-8 z-40 select-none animate-dock-float"
          >
            {/* Dynamic Island Ambient Rim Glow (Sharp, localized halo) */}
            <motion.div
              layout
              animate={{
                opacity: [0.25, 0.5, 0.25],
                scale: [0.98, 1.02, 0.98]
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: 'easeInOut'
              }}
              className="absolute -inset-0.5 rounded-full blur-lg pointer-events-none transition-colors duration-500"
              style={{
                backgroundColor: activeItem.accent,
                filter: 'blur(16px)'
              }}
            />

            {/* Dynamic Island Capsule Shell (OLED Jet Black with specular highlight) */}
            <motion.div
              layout
              transition={{
                type: 'spring',
                stiffness: 440,
                damping: 32,
                mass: 0.75
              }}
              className="
                relative flex items-center bg-black/92 backdrop-blur-3xl
                rounded-full border border-white/15 p-1.5 sm:p-2
                shadow-[0_16px_50px_rgba(0,0,0,0.95)] overflow-hidden
              "
              style={{
                boxShadow: `0 20px 50px rgba(0, 0, 0, 0.95), 0 0 15px -3px ${activeItem.accent}40, inset 0 1px 1px rgba(255, 255, 255, 0.2)`
              }}
            >
              {/* Dynamic Island Mode 1: Compact Island Pill (When scrolled down and not hovered) */}
              {isCompact && !isHovered ? (
                <motion.div
                  key="compact-island"
                  layout
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.85 }}
                  transition={{ type: 'spring', stiffness: 450, damping: 30 }}
                  onClick={() => setIsCompact(false)}
                  className="flex items-center gap-3 px-3.5 py-1.5 cursor-pointer group"
                >
                  {/* Active Section Indicator Icon with accent color */}
                  <div
                    className="w-7 h-7 rounded-full flex items-center justify-center shadow-lg transition-transform group-hover:scale-110"
                    style={{
                      backgroundColor: activeItem.accent,
                      color: activeItem.textColor,
                      boxShadow: `0 0 12px ${activeItem.accent}80`
                    }}
                  >
                    <ActiveIcon className="w-4 h-4 fill-current stroke-[2.2]" />
                  </div>

                  {/* Section Label */}
                  <span className="text-xs font-bold text-white tracking-wide">
                    {activeItem.label}
                  </span>

                  {/* Dynamic Island Live Music Equalizer Indicator (If audio is streaming) */}
                  {currentTrack && isPlaying && (
                    <div className="flex items-center gap-1 pl-1 border-l border-white/15">
                      <span className="w-0.5 h-3 bg-[#E10600] animate-eq-1 rounded-full" />
                      <span className="w-0.5 h-4 bg-[#E10600] animate-eq-2 rounded-full" />
                      <span className="w-0.5 h-2.5 bg-[#E10600] animate-eq-3 rounded-full" />
                    </div>
                  )}

                  {/* Expand chevron hint */}
                  <ChevronRight className="w-3.5 h-3.5 text-white/40 group-hover:text-white transition-colors" />
                </motion.div>
              ) : (
                /* Dynamic Island Mode 2: Full Expanded Island with 5 Sectors */
                <motion.div
                  key="expanded-island"
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                  className="flex items-center gap-1 sm:gap-1.5"
                >
                  {NAV_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const isActive = item.path === '/'
                      ? location.pathname === '/'
                      : location.pathname.startsWith(item.path);

                    return (
                      <NavLink
                        key={item.path}
                        to={item.path}
                        onMouseEnter={() => setHoveredPath(item.path)}
                        className="relative flex items-center gap-2 px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-semibold select-none group"
                      >
                        {/* Dynamic Island Active Glowing Capsule Pill */}
                        {isActive && (
                          <motion.div
                            layoutId="dynamicIslandActivePill"
                            transition={{
                              type: 'spring',
                              stiffness: 450,
                              damping: 32,
                              mass: 0.8
                            }}
                            className="absolute inset-0 rounded-full"
                            style={{
                              backgroundColor: item.accent,
                              boxShadow: `0 0 16px 2px ${item.accent}90, inset 0 1px 1px rgba(255, 255, 255, 0.45)`
                            }}
                          />
                        )}

                        {/* Hover Capsule Follower */}
                        {hoveredPath === item.path && !isActive && (
                          <motion.div
                            layoutId="dynamicIslandHoverPill"
                            transition={{
                              type: 'spring',
                              stiffness: 450,
                              damping: 35
                            }}
                            className="absolute inset-0 rounded-full bg-white/10 backdrop-blur-sm border border-white/15"
                          />
                        )}

                        {/* Icon with Tactile Micro-bounce */}
                        <motion.div
                          animate={isActive ? { scale: [1, 1.18, 1], rotate: [0, -5, 0] } : { scale: 1, rotate: 0 }}
                          transition={{ duration: 0.3, ease: 'easeOut' }}
                          whileHover={{ scale: 1.15 }}
                          whileTap={{ scale: 0.9 }}
                          className="relative z-10 flex items-center justify-center"
                        >
                          <Icon
                            className="w-4 h-4 sm:w-4.5 sm:h-4.5 transition-colors duration-200"
                            style={{
                              color: isActive
                                ? item.textColor
                                : hoveredPath === item.path
                                ? '#FFFFFF'
                                : 'rgba(255, 255, 255, 0.65)'
                            }}
                          />
                        </motion.div>

                        {/* Text Label */}
                        <motion.span
                          layout
                          className={`relative z-10 tracking-tight transition-colors duration-200 ${
                            isActive ? 'font-bold inline' : 'font-medium hidden sm:inline'
                          }`}
                          style={{
                            color: isActive
                              ? item.textColor
                              : hoveredPath === item.path
                              ? '#FFFFFF'
                              : 'rgba(255, 255, 255, 0.65)'
                          }}
                        >
                          {item.label}
                        </motion.span>
                      </NavLink>
                    );
                  })}

                  {/* Live Equalizer Activity Tag in Island when music is playing */}
                  {currentTrack && isPlaying && (
                    <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/5 border border-white/10 ml-1">
                      <Volume2 className="w-3.5 h-3.5 text-[#E10600] animate-pulse" />
                      <div className="flex items-center gap-0.5">
                        <span className="w-0.5 h-2.5 bg-[#E10600] animate-eq-1 rounded-full" />
                        <span className="w-0.5 h-3.5 bg-[#E10600] animate-eq-2 rounded-full" />
                        <span className="w-0.5 h-2 bg-[#E10600] animate-eq-3 rounded-full" />
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </motion.div>
          </motion.nav>
        )}
      </AnimatePresence>

      {/* Floating reveal button when hidden on mobile */}
      <AnimatePresence>
        {!isVisible && (
          <motion.button
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setIsVisible(true)}
            className="fixed bottom-4 left-4 sm:left-6 z-40 p-3 rounded-full bg-black/90 text-white/90 hover:text-white sm:hidden shadow-2xl border border-white/20"
            style={{ borderColor: activeItem.accent }}
            aria-label="Reveal Navigation Dock"
          >
            <ChevronUp className="w-5 h-5" />
          </motion.button>
        )}
      </AnimatePresence>
    </>
  );
};

export default FloatingNavigation;
