import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, User, Shield, LogOut, Bookmark, Play, X, ChevronDown, Volume2, Sliders, Palette } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../themes/ThemeContext';
import { useMusicPlayer } from '../../context/MusicPlayerContext';
import { ThemeQuickDropdown } from '../common/ThemeSelector';
import API from '../../services/api';

const Header = () => {
  const { user, logout, isAdmin } = useAuth();
  const { currentTheme, themeConfig } = useTheme();
  const { currentTrack, isPlaying } = useMusicPlayer();
  const navigate = useNavigate();
  const location = useLocation();

  const accentColor = themeConfig?.accent || '#FFC900';

  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);
  const [isHeaderVisible, setIsHeaderVisible] = useState(true);
  const [isHeaderHovered, setIsHeaderHovered] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const searchRef = useRef(null);
  const inputRef = useRef(null);
  const profileRef = useRef(null);
  const themeRef = useRef(null);
  const lastScrollY = useRef(0);

  // When details should expand: mouse hovered over header, search focused, query typed, suggestions open, profile open, or theme open
  const isDetailsVisible = isHeaderHovered || isSearchFocused || searchQuery.trim().length > 0 || showSuggestions || profileOpen || themeOpen;

  // Dynamic Island Scroll Physics & Auto-Hide on deep scroll down
  useEffect(() => {
    if (isAdmin) return;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      // Track scroll state for island compaction
      if (currentScrollY > 40) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }

      // Always show when near the very top of the page
      if (currentScrollY <= 60) {
        setIsHeaderVisible(true);
        lastScrollY.current = currentScrollY;
        return;
      }

      // Keep island visible when actively searching, profile open, or hovering
      if (showSuggestions || profileOpen || themeOpen || isHeaderHovered || isSearchFocused || searchQuery.trim()) {
        setIsHeaderVisible(true);
        lastScrollY.current = currentScrollY;
        return;
      }

      const diff = currentScrollY - lastScrollY.current;

      // Smooth auto-hide on deep, fast scroll down
      if (diff > 20 && currentScrollY > 240) {
        setIsHeaderVisible(false);
      }
      // Fluidly reveal on scroll up
      else if (diff < -12) {
        setIsHeaderVisible(true);
      }

      lastScrollY.current = currentScrollY;
    };

    const handleMouseMove = (e) => {
      // Auto-reveal when cursor approaches top 50px
      if (e.clientY < 50) {
        setIsHeaderVisible(true);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [showSuggestions, profileOpen, isHeaderHovered, isSearchFocused, searchQuery, isAdmin]);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSuggestions(false);
        setIsSearchFocused(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
      if (themeRef.current && !themeRef.current.contains(e.target)) {
        setThemeOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced search suggestions
  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const res = await API.get(`/search/suggestions?q=${encodeURIComponent(searchQuery.trim())}`);
        if (res.data.success) {
          setSuggestions(res.data.data);
          setShowSuggestions(true);
        }
      } catch (err) {
        console.error('[Search Suggestions Error]', err);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setShowSuggestions(false);
    setIsSearchFocused(false);
    navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  const handleSelectSuggestion = (item) => {
    setShowSuggestions(false);
    setIsSearchFocused(false);
    setSearchQuery('');
    navigate(`/${item.type}/${item.id}`);
  };

  // Open & focus search immediately
  const handleOpenSearch = () => {
    setIsSearchFocused(true);
    setTimeout(() => {
      inputRef.current?.focus();
    }, 60);
  };

  // Skip showing global consumer header if in admin layout or auth routes
  const isAuthRoute = ['/login', '/register', '/forgot-password', '/reset-password'].includes(location.pathname);
  if (location.pathname.startsWith('/admin') || isAuthRoute) {
    return null;
  }

  // Render quick suggestions dropdown
  const renderSuggestionsDropdown = (align = 'center') => {
    return (
      <AnimatePresence>
        {showSuggestions && suggestions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            className={`
              absolute top-full ${align === 'right' ? 'right-0' : 'left-1/2 -translate-x-1/2'} mt-3 z-50
              w-80 sm:w-96 bg-black/95 backdrop-blur-3xl rounded-2xl p-2 border border-white/20
              shadow-[0_20px_50px_rgba(0,0,0,0.95)] overflow-hidden
            `}
          >
            <div className="text-[10px] font-semibold tracking-wider text-white/40 uppercase px-3 py-1.5 border-b border-white/10">
              Quick Suggestions
            </div>
            <div className="max-h-72 overflow-y-auto divide-y divide-white/5">
              {suggestions.map((item) => (
                <button
                  key={`${item.type}-${item.id}`}
                  onClick={() => handleSelectSuggestion(item)}
                  className="w-full flex items-center gap-3 p-2 rounded-xl text-left hover:bg-white/10 transition-colors"
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-9 h-11 object-cover rounded-lg flex-shrink-0 bg-white/5"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="text-xs sm:text-sm font-semibold text-white truncate">
                      {item.title}
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-white/50">
                      <span className="capitalize text-white/70">{item.type}</span>
                      <span>•</span>
                      <span>{item.meta}</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
            <button
              onClick={handleSearchSubmit}
              className="w-full py-2 text-center text-xs font-semibold text-white/70 hover:text-white border-t border-white/10 mt-1 block"
            >
              Press Enter for full search &rarr;
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    );
  };

  if (location.pathname === '/dock-preview') return null;

  return (
    <>
      {/* Invisible Top Hover Sensor Zone */}
      <div
        className="fixed top-0 inset-x-0 h-4 z-40 pointer-events-auto"
        onMouseEnter={() => setIsHeaderVisible(true)}
      />

      {/* TOP DYNAMIC ISLAND CAPSULE HEADER */}
      <div className="fixed top-2.5 sm:top-3.5 inset-x-0 flex justify-center z-50 pointer-events-none px-3">
        <motion.header
          layout
          onMouseEnter={() => setIsHeaderHovered(true)}
          onMouseLeave={() => setIsHeaderHovered(false)}
          animate={{
            y: isHeaderVisible ? 0 : -95,
            opacity: isHeaderVisible ? 1 : 0
          }}
          transition={{
            layout: { type: 'spring', stiffness: 360, damping: 28, mass: 0.8 },
            y: { type: 'spring', stiffness: 400, damping: 30 }
          }}
          className={`
            pointer-events-auto relative select-none
            transition-[max-width,width] duration-300 ease-out
            ${
              isDetailsVisible
                ? 'w-full max-w-2xl sm:max-w-3xl md:max-w-4xl'
                : 'w-auto'
            }
            ${!isHeaderVisible ? 'pointer-events-none' : ''}
          `}
        >
          {/* Dynamic Island Ambient Halo Glow */}
          <motion.div
            layout
            className="absolute -inset-1 rounded-full blur-xl pointer-events-none transition-colors duration-500"
            style={{
              backgroundColor: `${accentColor}35`
            }}
            animate={{
              opacity: isDetailsVisible ? 0.6 : 0.28,
              scale: isDetailsVisible ? 1.03 : 0.98
            }}
            transition={{ duration: 0.35 }}
          />

          {/* Dynamic Island Capsule Shell (OLED Jet Black with specular highlight & spring layout) */}
          <motion.div
            layout
            transition={{
              type: 'spring',
              stiffness: 360,
              damping: 28,
              mass: 0.8
            }}
            className="
              relative flex items-center justify-between gap-3 sm:gap-6
              px-3.5 py-1.5 sm:px-5 sm:py-2
              bg-[#000000]/92 backdrop-blur-3xl rounded-full
              border border-white/15
            "
            style={{
              boxShadow: `0 20px 50px rgba(0, 0, 0, 0.95), 0 0 25px -4px ${accentColor}35, inset 0 1px 1px rgba(255, 255, 255, 0.2)`
            }}
          >
            {/* Specular Liquid Glass Top Highlight Ridge */}
            <div className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-white/35 to-transparent pointer-events-none rounded-full" />

            {/* 1. LEFT TOP SIDE: VIBE Brand Icon */}
            <motion.div layout className="flex items-center gap-2 sm:gap-2.5 flex-shrink-0">
              <Link to="/" className="flex items-center gap-2 group">
                <span className="text-lg sm:text-xl font-black tracking-widest text-white transition-all duration-300 group-hover:scale-105">
                  VIBE
                </span>
                <div className="relative flex items-center justify-center">
                  <span
                    className="w-2.5 h-2.5 rounded-full transition-colors duration-500"
                    style={{
                      backgroundColor: accentColor,
                      boxShadow: `0 0 12px ${accentColor}`
                    }}
                  />
                  <span
                    className="absolute w-2.5 h-2.5 rounded-full animate-ping opacity-60 pointer-events-none"
                    style={{ backgroundColor: accentColor }}
                  />
                </div>
              </Link>
            </motion.div>

            {/* 2. MIDDLE TOP SIDE: Search Bar (First icon only, expands on mouse move in) */}
            <motion.div
              layout
              ref={searchRef}
              className="relative flex items-center justify-center flex-1 max-w-md mx-2"
            >
              <AnimatePresence initial={false} mode="wait">
                {isDetailsVisible ? (
                  /* Expanded Full Search Input Bar on Mouse Move In */
                  <motion.div
                    key="search-expanded"
                    initial={{ opacity: 0, scale: 0.92, width: 36 }}
                    animate={{ opacity: 1, scale: 1, width: '100%' }}
                    exit={{ opacity: 0, scale: 0.92, width: 36 }}
                    transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                    className="relative w-full"
                  >
                    <form onSubmit={handleSearchSubmit} className="relative w-full">
                      <Search
                        className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 transition-colors duration-200"
                        style={{ color: isSearchFocused ? accentColor : 'rgba(255, 255, 255, 0.5)' }}
                      />
                      <input
                        ref={inputRef}
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onFocus={() => {
                          setIsSearchFocused(true);
                          if (suggestions.length > 0) setShowSuggestions(true);
                        }}
                        placeholder="Search movies, anime, music, games..."
                        className="
                          w-full pl-9 pr-8 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm
                          bg-white/5 text-white placeholder-white/40 border
                          focus:bg-white/10 focus:outline-none transition-all duration-200
                        "
                        style={{
                          borderColor: isSearchFocused || showSuggestions ? accentColor : 'rgba(255, 255, 255, 0.1)',
                          boxShadow: isSearchFocused ? `0 0 14px ${accentColor}25` : undefined
                        }}
                      />
                      {searchQuery && (
                        <button
                          type="button"
                          onClick={() => setSearchQuery('')}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-white/40 hover:text-white"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </form>

                    {renderSuggestionsDropdown('center')}
                  </motion.div>
                ) : (
                  /* First: Search Icon Only */
                  <motion.button
                    key="search-icon-only"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ type: 'spring', stiffness: 400, damping: 26 }}
                    type="button"
                    onClick={handleOpenSearch}
                    className="
                      flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-full
                      bg-white/5 hover:bg-white/15 border border-white/10 hover:border-white/25
                      text-white/70 hover:text-white transition-all shadow-sm
                    "
                    title="Search movies, anime, music, games..."
                    aria-label="Search"
                  >
                    <Search className="w-4 h-4" />
                  </motion.button>
                )}
              </AnimatePresence>
            </motion.div>

            {/* 3. RIGHT TOP SIDE: User Icon & Live Music (First icon only, expands on mouse move in) */}
            <motion.div layout className="flex items-center gap-2 sm:gap-2.5 flex-shrink-0">
              {/* Live Music Activity Indicator on the Dynamic Island */}
              <AnimatePresence>
                {currentTrack && isPlaying && (
                  <motion.div
                    layout
                    initial={{ opacity: 0, scale: 0.8, width: 0 }}
                    animate={{ opacity: 1, scale: 1, width: 'auto' }}
                    exit={{ opacity: 0, scale: 0.8, width: 0 }}
                    transition={{ type: 'spring', stiffness: 350, damping: 28 }}
                    className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/5 border border-white/10 overflow-hidden"
                    title={`Now Playing: ${currentTrack.title}`}
                  >
                    <Volume2 className="w-3.5 h-3.5 animate-pulse" style={{ color: accentColor }} />
                    {isDetailsVisible && (
                      <motion.div
                        initial={{ opacity: 0, width: 0 }}
                        animate={{ opacity: 1, width: 'auto' }}
                        exit={{ opacity: 0, width: 0 }}
                        className="hidden md:flex items-center gap-0.5"
                      >
                        <span className="w-0.5 h-2.5 rounded-full animate-eq-1" style={{ backgroundColor: accentColor }} />
                        <span className="w-0.5 h-3.5 rounded-full animate-eq-2" style={{ backgroundColor: accentColor }} />
                        <span className="w-0.5 h-2 rounded-full animate-eq-3" style={{ backgroundColor: accentColor }} />
                      </motion.div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Website Theme Quick Switcher Button & Dropdown */}
              <div ref={themeRef} className="relative">
                <motion.button
                  layout
                  whileTap={{ scale: 0.92 }}
                  onClick={() => {
                    setThemeOpen(!themeOpen);
                    setProfileOpen(false);
                  }}
                  className={`
                    flex items-center justify-center rounded-full bg-white/5 border border-white/15 hover:border-white/30 hover:bg-white/10 transition-all text-white/80 hover:text-white
                    ${isDetailsVisible ? 'px-2.5 py-1.5 gap-1.5 text-xs font-semibold' : 'p-1.5'}
                  `}
                  title="Change Website Theme"
                >
                  <Palette
                    className="w-4 h-4 transition-transform hover:rotate-12"
                    style={{ color: accentColor }}
                  />
                  {isDetailsVisible && (
                    <span className="hidden sm:inline text-[11px] font-bold tracking-wider uppercase text-white/70">
                      Theme
                    </span>
                  )}
                </motion.button>

                <ThemeQuickDropdown
                  isOpen={themeOpen}
                  onClose={() => setThemeOpen(false)}
                  align="right"
                />
              </div>

              {/* User Icon & Profile Menu */}
              {user ? (
                <div ref={profileRef} className="relative">
                  <motion.button
                    layout
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setProfileOpen(!profileOpen)}
                    className={`
                      flex items-center rounded-full bg-white/5 border border-white/15 hover:border-white/30 transition-all overflow-hidden
                      ${isDetailsVisible ? 'gap-2 p-1 sm:p-1.5 pr-2 sm:pr-2.5' : 'p-0.5 sm:p-1'}
                    `}
                    title={user.name}
                  >
                    <img
                      src={user.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'}
                      alt={user.name}
                      className="w-7 h-7 sm:w-7.5 sm:h-7.5 rounded-full object-cover flex-shrink-0"
                    />
                    <AnimatePresence>
                      {isDetailsVisible && (
                        <motion.div
                          initial={{ opacity: 0, width: 0 }}
                          animate={{ opacity: 1, width: 'auto' }}
                          exit={{ opacity: 0, width: 0 }}
                          transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                          className="flex items-center gap-1 overflow-hidden"
                        >
                          <span className="text-xs font-semibold text-white max-w-[90px] truncate whitespace-nowrap">
                            {user.name.split(' ')[0]}
                          </span>
                          <ChevronDown className="w-3.5 h-3.5 text-white/60 flex-shrink-0" />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.button>

                  {/* Profile Dropdown with Spring Entrance */}
                  <AnimatePresence>
                    {profileOpen && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.92, y: 8 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.92, y: 8 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                        className="
                          absolute right-0 mt-3 w-56 z-50
                          bg-black/95 backdrop-blur-3xl rounded-2xl p-2 border border-white/15
                          shadow-[0_20px_50px_rgba(0,0,0,0.95)]
                        "
                      >
                        <div className="px-3 py-2 border-b border-white/10 mb-1">
                          <p className="text-sm font-bold text-white truncate">{user.name}</p>
                          <p className="text-[11px] text-white/50 truncate">{user.email}</p>
                          <span
                            className="inline-block mt-1 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full"
                            style={{
                              backgroundColor: accentColor,
                              color: currentTheme === 'home' ? '#08090B' : '#FFFFFF'
                            }}
                          >
                            {user.role}
                          </span>
                        </div>

                        <Link
                          to="/profile"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-white/80 hover:text-white hover:bg-white/10 transition-colors"
                        >
                          <Bookmark className="w-4 h-4 text-white/60" />
                          <span>My Library & Playlists</span>
                        </Link>

                        <Link
                          to="/profile?tab=settings"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-white/80 hover:text-white hover:bg-white/10 transition-colors"
                        >
                          <Palette className="w-4 h-4 text-white/60" />
                          <span>Website Themes</span>
                        </Link>

                        <Link
                          to="/profile?tab=settings"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-white/80 hover:text-white hover:bg-white/10 transition-colors"
                        >
                          <Sliders className="w-4 h-4 text-white/60" />
                          <span>Settings & Preferences</span>
                        </Link>

                        {isAdmin && (
                          <Link
                            to="/admin"
                            onClick={() => setProfileOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-[#39FF88] hover:bg-[#39FF88]/10 transition-colors"
                          >
                            <Shield className="w-4 h-4" />
                            <span>Admin Control Panel</span>
                          </Link>
                        )}

                        <button
                          onClick={() => { setProfileOpen(false); logout(); }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium text-red-400 hover:bg-red-500/10 transition-colors border-t border-white/10 mt-1"
                        >
                          <LogOut className="w-4 h-4" />
                          <span>Sign Out</span>
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                /* Logged out state */
                <AnimatePresence initial={false} mode="wait">
                  {isDetailsVisible ? (
                    <motion.div
                      key="auth-expanded"
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: 'auto' }}
                      exit={{ opacity: 0, width: 0 }}
                      className="flex items-center gap-2 overflow-hidden"
                    >
                      <Link
                        to="/login"
                        className="px-3 sm:px-4 py-1 sm:py-1.5 text-xs sm:text-sm font-semibold rounded-full bg-white/5 border border-white/15 text-white hover:bg-white/15 transition-all whitespace-nowrap"
                      >
                        Sign In
                      </Link>
                      <Link
                        to="/register"
                        className="hidden sm:inline-flex px-4 py-1.5 text-xs sm:text-sm font-bold rounded-full transition-all whitespace-nowrap"
                        style={{
                          backgroundColor: accentColor,
                          color: currentTheme === 'home' ? '#08090B' : '#FFFFFF',
                          boxShadow: `0 0 15px ${accentColor}60`
                        }}
                      >
                        Join VIBE
                      </Link>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="auth-icon-only"
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.8 }}
                    >
                      <Link
                        to="/login"
                        className="flex items-center justify-center w-8 h-8 sm:w-8.5 sm:h-8.5 rounded-full bg-white/5 border border-white/15 hover:border-white/30 text-white/80 hover:text-white transition-all shadow-sm"
                        title="Sign In"
                      >
                        <User className="w-4 h-4" />
                      </Link>
                    </motion.div>
                  )}
                </AnimatePresence>
              )}
            </motion.div>
          </motion.div>
        </motion.header>
      </div>
    </>
  );
};

export default Header;
