import React, { useState, useEffect, useRef } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, Film, Tv, Music, Gamepad2, ChevronUp } from 'lucide-react';
import { useTheme } from '../../themes/ThemeContext';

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

      // Hide on scroll down past 150px, reveal on scroll up
      if (currentScrollY > lastScrollY.current && currentScrollY > 150) {
        setIsVisible(false);
      } else {
        setIsVisible(true);
      }

      lastScrollY.current = currentScrollY;

      // Inactivity hide after 5 seconds on desktop unless hovered
      clearTimeout(hideTimeoutRef.current);
      hideTimeoutRef.current = setTimeout(() => {
        if (!isHovered && window.scrollY > 300) {
          setIsVisible(false);
        }
      }, 5000);
    };

    const handleMouseMove = (e) => {
      // Reveal dock when mouse approaches the bottom 80px of screen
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
      {/* Invisible Hover Trigger Zone at bottom edge for desktop */}
      <div
        className="fixed bottom-0 inset-x-0 h-8 z-30 pointer-events-auto"
        onMouseEnter={() => setIsVisible(true)}
      />

      {/* Floating Glass Dock with Spring Transitions */}
      <AnimatePresence>
        {isVisible && (
          <motion.nav
            initial={{ y: 80, opacity: 0, scale: 0.95 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 80, opacity: 0, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 350, damping: 30 }}
            onMouseEnter={() => { setIsHovered(true); setIsVisible(true); }}
            onMouseLeave={() => { setIsHovered(false); setHoveredPath(null); }}
            className="fixed bottom-6 left-4 sm:left-6 md:left-8 z-40 select-none animate-dock-float"
          >
            {/* Ambient Breathing Neon Glow Layer */}
            <motion.div
              animate={{
                opacity: [0.35, 0.7, 0.35],
                scale: [0.97, 1.03, 0.97]
              }}
              transition={{
                duration: 3.5,
                repeat: Infinity,
                ease: 'easeInOut'
              }}
              className="absolute inset-0 rounded-full blur-xl pointer-events-none transition-colors duration-500"
              style={{
                backgroundColor: activeItem.accent,
                filter: 'blur(20px)'
              }}
            />

            {/* Glass Dock Body */}
            <div className="
              relative flex items-center gap-1 sm:gap-2 px-3 py-2 sm:px-4 sm:py-2.5
              liquid-glass-elevated rounded-full
              border border-white/20 shadow-2xl backdrop-blur-2xl
            ">
              {/* Subtle dynamic border glow */}
              <div
                className="absolute inset-0 rounded-full opacity-30 pointer-events-none transition-all duration-500"
                style={{
                  border: `1.5px solid ${activeItem.accent}`
                }}
              />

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
                    className="relative flex items-center gap-2 px-3.5 sm:px-4 py-2 rounded-full text-xs sm:text-sm font-semibold select-none group"
                  >
                    {/* 1. SLIDING ACTIVE PILL (Framer Motion spring layoutId) */}
                    {isActive && (
                      <motion.div
                        layoutId="activeNavPill"
                        transition={{
                          type: 'spring',
                          stiffness: 420,
                          damping: 32,
                          mass: 0.8
                        }}
                        className="absolute inset-0 rounded-full"
                        style={{
                          backgroundColor: item.accent,
                          boxShadow: `0 0 18px 2px ${item.accent}99, inset 0 1px 1px rgba(255, 255, 255, 0.5)`
                        }}
                      />
                    )}

                    {/* 2. HOVER FOLLOWER PILL (Smoothly slides over hovered items) */}
                    {hoveredPath === item.path && !isActive && (
                      <motion.div
                        layoutId="hoverNavPill"
                        transition={{
                          type: 'spring',
                          stiffness: 450,
                          damping: 35
                        }}
                        className="absolute inset-0 rounded-full bg-white/10 backdrop-blur-sm border border-white/15"
                      />
                    )}

                    {/* 3. ICON WITH SPRING BOUNCE */}
                    <motion.div
                      animate={isActive ? { scale: [1, 1.2, 1], rotate: [0, -6, 0] } : { scale: 1, rotate: 0 }}
                      transition={{ duration: 0.35, ease: 'easeOut' }}
                      whileHover={{ scale: 1.15, rotate: 5 }}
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

                    {/* 4. LABEL */}
                    <motion.span
                      layout
                      className={`relative z-10 transition-colors duration-200 ${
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
            className="fixed bottom-4 left-4 sm:left-6 z-40 p-3 rounded-full liquid-glass-elevated text-white/90 hover:text-white sm:hidden shadow-2xl border border-white/20"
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
