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
  ChevronUp
} from 'lucide-react';
import { useTheme } from '../../themes/ThemeContext';

const NAV_ITEMS = [
  { path: '/', label: 'Home', icon: Home },
  { path: '/movies', label: 'Movies', icon: Film },
  { path: '/anime', label: 'Anime', icon: Tv },
  { path: '/music', label: 'Music', icon: Music },
  { path: '/games', label: 'Games', icon: Gamepad2 },
];

const MENU_ITEMS = [
  { label: 'Profile', icon: User, path: '/profile' },
  { label: 'My Library', icon: Bookmark, path: '/profile' },
  { label: 'Playlists', icon: ListMusic, path: '/profile' },
  { label: 'Watch History', icon: Clock, path: '/profile' },
  { label: 'Settings', icon: Settings, path: '/profile' },
  { label: 'Help & Support', icon: HelpCircle, action: 'help' },
];

const FloatingNavigation = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentTheme } = useTheme();

  const [isVisible, setIsVisible] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const [hoveredPath, setHoveredPath] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);

  const dockRef = useRef(null);
  const menuRef = useRef(null);
  const lastScrollY = useRef(0);
  const hideTimeoutRef = useRef(null);

  // Suppress dock if inside admin dashboard
  const isAdmin = location.pathname.startsWith('/admin');

  // Close overflow menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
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

      // Keep dock visible if hovered or menu is open
      if (isHovered || menuOpen) {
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
        if (!isHovered && !menuOpen && window.scrollY > 300) {
          setIsVisible(false);
        }
      }, 6000);
    };

    const handleMouseMove = (e) => {
      // Reveal dock when mouse approaches bottom 80px
      if (window.innerHeight - e.clientY < 80) {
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
  }, [isHovered, menuOpen, isAdmin]);

  if (isAdmin) return null;

  return (
    <>
      {/* Invisible Hover Trigger Zone at bottom center */}
      <div
        className="fixed bottom-0 inset-x-0 h-8 z-30 pointer-events-auto"
        onMouseEnter={() => setIsVisible(true)}
      />

      {/* DYNAMIC ISLAND FLOATING NAVIGATION PILL (BOTTOM CENTER) */}
      <div className="fixed bottom-6 inset-x-0 flex justify-center items-center pointer-events-none z-40 px-4">
        <AnimatePresence>
          {isVisible && (
            <motion.nav
              ref={dockRef}
              initial={{ y: 70, opacity: 0, scale: 0.92 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 70, opacity: 0, scale: 0.92 }}
              transition={{
                type: 'spring',
                stiffness: 400,
                damping: 28,
                mass: 0.7
              }}
              onMouseEnter={() => { setIsHovered(true); setIsVisible(true); }}
              onMouseLeave={() => { setIsHovered(false); setHoveredPath(null); }}
              className="relative pointer-events-auto select-none"
            >
              {/* Ambient Pulsing Glow Halo Behind the Island */}
              <motion.div
                animate={{
                  scale: isHovered ? [1, 1.08, 1] : [1, 1.03, 1],
                  opacity: isHovered ? [0.35, 0.5, 0.35] : [0.18, 0.28, 0.18]
                }}
                transition={{
                  repeat: Infinity,
                  duration: 3.5,
                  ease: 'easeInOut'
                }}
                className="absolute -inset-1 rounded-full blur-xl pointer-events-none transition-colors duration-500"
                style={{ backgroundColor: '#FFC900' }}
              />

              {/* Dynamic Island Black Glass Capsule */}
              <motion.div
                layout
                whileHover={{ scale: 1.025 }}
                whileTap={{ scale: 0.98 }}
                transition={{
                  type: 'spring',
                  stiffness: 420,
                  damping: 26,
                  mass: 0.6
                }}
                className="
                  relative inline-flex items-center justify-center gap-1 sm:gap-1.5 md:gap-2
                  px-3 py-2 sm:px-4 sm:py-2.5
                  bg-[#000000]/92 backdrop-blur-3xl rounded-full
                  shadow-[0_20px_50px_rgba(0,0,0,0.85)]
                "
                style={{
                  boxShadow: '0 20px 50px rgba(0, 0, 0, 0.85)'
                }}
              >
                {/* Centered Navigation Tabs */}
                <div className="flex items-center justify-center gap-1 sm:gap-1.5 md:gap-2">
              {/* NAVIGATION ITEMS */}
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
                    className="relative flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-semibold select-none group"
                  >
                    {/* Active Yellow Capsule with Rounded Corners (Framer Motion Spring) */}
                    {isActive && (
                      <motion.div
                        layoutId="dynamicIslandActivePill"
                        transition={{
                          type: 'spring',
                          stiffness: 440,
                          damping: 32,
                          mass: 0.8
                        }}
                        className="absolute inset-0 rounded-full bg-[#FFC900] shadow-[0_0_16px_rgba(255,201,0,0.5),inset_0_1px_1px_rgba(255,255,255,0.4)]"
                      />
                    )}

                    {/* Inactive Hover Indicator */}
                    {hoveredPath === item.path && !isActive && (
                      <motion.div
                        layoutId="dynamicIslandHoverPill"
                        transition={{
                          type: 'spring',
                          stiffness: 450,
                          damping: 35
                        }}
                        className="absolute inset-0 rounded-full bg-white/10"
                      />
                    )}

                    {/* Icon with Tactile Micro-Scale & Dynamic Bounce */}
                    <motion.div
                      animate={isActive ? { scale: [1, 1.2, 1], y: [0, -1, 0] } : { scale: 1, y: 0 }}
                      transition={{ duration: 0.35, ease: 'easeOut' }}
                      whileHover={{ scale: 1.15 }}
                      whileTap={{ scale: 0.88 }}
                      className="relative z-10 flex items-center justify-center"
                    >
                      <Icon
                        className="w-4 h-4 sm:w-4.5 sm:h-4.5 transition-colors duration-200"
                        style={{
                          color: isActive
                            ? '#08090B'
                            : hoveredPath === item.path
                            ? '#FFFFFF'
                            : 'rgba(255, 255, 255, 0.75)'
                        }}
                      />
                    </motion.div>

                    {/* Small Text Label */}
                    <motion.span
                      layout
                      className={`relative z-10 text-xs sm:text-sm transition-colors duration-200 ${
                        isActive ? 'font-black text-[#08090B]' : 'font-medium text-white/75 group-hover:text-white hidden xs:inline sm:inline'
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
                  </NavLink>
                );
              })}
            </div>

            {/* THREE-DOT OVERFLOW MENU BUTTON (⋯) AT RIGHT END */}
            <div ref={menuRef} className="relative flex items-center pl-1 sm:pl-1.5">
              <motion.button
                whileHover={{ scale: 1.15 }}
                whileTap={{ scale: 0.88 }}
                onClick={() => setMenuOpen(!menuOpen)}
                className={`
                  p-2 sm:p-2.5 rounded-full flex items-center justify-center transition-all duration-200
                  ${menuOpen ? 'bg-white/20 text-[#FFC900]' : 'text-white/75 hover:text-white hover:bg-white/10'}
                `}
                title="More Options"
                aria-label="More Navigation Options"
              >
                <motion.div
                  animate={{ rotate: menuOpen ? 90 : 0 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                  className="flex items-center justify-center"
                >
                  <MoreHorizontal className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
                </motion.div>
              </motion.button>

              {/* FLOATING GLASSMORPHISM DROPDOWN MENU (OPENS ABOVE THE PILL) */}
              <AnimatePresence>
                {menuOpen && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.85, y: 15 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.85, y: 15 }}
                    transition={{
                      type: 'spring',
                      stiffness: 420,
                      damping: 26,
                      mass: 0.6
                    }}
                    style={{ transformOrigin: 'bottom right' }}
                    className="
                      absolute bottom-full mb-3 right-0
                      w-52 sm:w-56 p-1.5 sm:p-2
                      bg-[#000000]/95 backdrop-blur-3xl rounded-2xl
                      border border-white/15
                      shadow-[0_20px_50px_rgba(0,0,0,0.95)] z-50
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
                                text-xs sm:text-sm font-medium text-white/80 hover:text-white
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
            </motion.div>
          </motion.nav>
        )}
      </AnimatePresence>
    </div>

      {/* Floating reveal button when hidden on mobile */}
      <div className="fixed bottom-4 inset-x-0 flex justify-center pointer-events-none z-40">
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
              aria-label="Reveal Navigation Pill"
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
