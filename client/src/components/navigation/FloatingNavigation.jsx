import React, { useState, useEffect, useRef } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, Film, Tv, Music, Gamepad2, ChevronUp, Volume2 } from 'lucide-react';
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

      // Hide on scroll down past 160px, reveal on scroll up
      if (currentScrollY > lastScrollY.current && currentScrollY > 160) {
        setIsVisible(false);
      } else {
        setIsVisible(true);
      }

      lastScrollY.current = currentScrollY;

      // Inactivity hide after 6 seconds on desktop unless hovered
      clearTimeout(hideTimeoutRef.current);
      hideTimeoutRef.current = setTimeout(() => {
        if (!isHovered && window.scrollY > 300) {
          setIsVisible(false);
        }
      }, 6000);
    };

    const handleMouseMove = (e) => {
      // Reveal dock when mouse approaches bottom-left edge of screen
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

  return (
    <>
      {/* Invisible Hover Trigger Zone at bottom-left */}
      <div
        className="fixed bottom-0 left-0 w-80 h-10 z-30 pointer-events-auto"
        onMouseEnter={() => setIsVisible(true)}
      />

      {/* DYNAMIC ISLAND NAVIGATION CAPSULE (TIGHT-FITTING OLED BLACK PILL) */}
      <AnimatePresence>
        {isVisible && (
          <motion.nav
            initial={{ y: 60, opacity: 0, scale: 0.95 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 60, opacity: 0, scale: 0.95 }}
            transition={{
              type: 'spring',
              stiffness: 400,
              damping: 30,
              mass: 0.8
            }}
            onMouseEnter={() => { setIsHovered(true); setIsVisible(true); }}
            onMouseLeave={() => { setIsHovered(false); setHoveredPath(null); }}
            className="fixed bottom-6 left-4 sm:left-6 md:left-8 z-40 select-none"
          >
            {/* Dynamic Island Capsule Shell */}
            <div
              className="
                relative inline-flex items-center gap-1 sm:gap-2 px-2.5 py-2 sm:px-3.5 sm:py-2.5
                bg-[#000000]/95 backdrop-blur-2xl rounded-full
                border border-white/15 shadow-[0_16px_45px_rgba(0,0,0,0.9)]
              "
              style={{
                boxShadow: `0 16px 45px rgba(0, 0, 0, 0.9), 0 0 15px -3px ${activeItem.accent}40, inset 0 1px 1px rgba(255, 255, 255, 0.15)`
              }}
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
                    className="relative flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-semibold select-none group"
                  >
                    {/* Dynamic Island Active Glowing Pill (Liquid Spring) */}
                    {isActive && (
                      <motion.div
                        layoutId="dynamicIslandActivePill"
                        transition={{
                          type: 'spring',
                          stiffness: 420,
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

                    {/* Hover Pill Follower */}
                    {hoveredPath === item.path && !isActive && (
                      <motion.div
                        layoutId="dynamicIslandHoverPill"
                        transition={{
                          type: 'spring',
                          stiffness: 450,
                          damping: 35
                        }}
                        className="absolute inset-0 rounded-full bg-white/10 border border-white/15"
                      />
                    )}

                    {/* Icon */}
                    <Icon
                      className="w-4 h-4 sm:w-4.5 sm:h-4.5 relative z-10 transition-transform duration-200 group-hover:scale-110"
                      style={{
                        color: isActive
                          ? item.textColor
                          : hoveredPath === item.path
                          ? '#FFFFFF'
                          : 'rgba(255, 255, 255, 0.7)'
                      }}
                    />

                    {/* Label */}
                    <span
                      className={`relative z-10 text-xs sm:text-sm transition-colors duration-200 ${
                        isActive ? 'font-bold' : 'font-medium'
                      }`}
                      style={{
                        color: isActive
                          ? item.textColor
                          : hoveredPath === item.path
                          ? '#FFFFFF'
                          : 'rgba(255, 255, 255, 0.7)'
                      }}
                    >
                      {item.label}
                    </span>
                  </NavLink>
                );
              })}

              {/* Dynamic Island Live Music Activity Equalizer (Visible when audio is playing) */}
              {currentTrack && isPlaying && (
                <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/5 border border-white/10 ml-0.5">
                  <Volume2 className="w-3.5 h-3.5 text-[#E10600] animate-pulse" />
                  <div className="flex items-center gap-0.5">
                    <span className="w-0.5 h-2.5 bg-[#E10600] animate-eq-1 rounded-full" />
                    <span className="w-0.5 h-3.5 bg-[#E10600] animate-eq-2 rounded-full" />
                    <span className="w-0.5 h-2 bg-[#E10600] animate-eq-3 rounded-full" />
                  </div>
                </div>
              )}
            </div>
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
