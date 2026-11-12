import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, User, Shield, LogOut, Bookmark, Play, X, ChevronDown, Maximize, Minimize } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../themes/ThemeContext';
import API from '../../services/api';

const Header = () => {
  const { user, logout, isAdmin } = useAuth();
  const { currentTheme, themeConfig } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const [searchQuery, setSearchQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isHeaderVisible, setIsHeaderVisible] = useState(true);
  const [isHeaderHovered, setIsHeaderHovered] = useState(false);

  const searchRef = useRef(null);
  const profileRef = useRef(null);
  const lastScrollY = useRef(0);

  // Auto-close / hide header on scroll down, reveal on scroll up
  useEffect(() => {
    if (isAdmin) return;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      // Always show at top of page
      if (currentScrollY <= 30) {
        setIsHeaderVisible(true);
        lastScrollY.current = currentScrollY;
        return;
      }

      // Do not auto-close if search suggestions or profile menu is actively open, or header is hovered
      if (showSuggestions || profileOpen || isHeaderHovered) {
        setIsHeaderVisible(true);
        lastScrollY.current = currentScrollY;
        return;
      }

      const diff = currentScrollY - lastScrollY.current;

      // Scrolling down: auto-close header with animation
      if (diff > 12 && currentScrollY > 70) {
        setIsHeaderVisible(false);
      }
      // Scrolling up: reveal header smoothly
      else if (diff < -12) {
        setIsHeaderVisible(true);
      }

      lastScrollY.current = currentScrollY;
    };

    const handleMouseMove = (e) => {
      // Auto-reveal when cursor touches top 35px
      if (e.clientY < 35) {
        setIsHeaderVisible(true);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [showSuggestions, profileOpen, isHeaderHovered, isAdmin]);

  // Sync fullscreen state
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => {
        console.warn('[VIBE Fullscreen Notice]', err.message);
      });
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen().catch(err => console.warn(err));
      }
    }
  };

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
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
        // Ignore suggestion errors
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setShowSuggestions(false);
    navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  const handleSelectSuggestion = (item) => {
    setShowSuggestions(false);
    setSearchQuery('');
    navigate(`/${item.type}/${item.id}`);
  };

  // Skip showing global consumer header if in full admin dashboard layout
  if (location.pathname.startsWith('/admin')) {
    return null;
  }

  return (
    <>
      {/* Invisible Top Hover Sensor Zone */}
      <div
        className="fixed top-0 inset-x-0 h-3 z-40 pointer-events-auto"
        onMouseEnter={() => setIsHeaderVisible(true)}
      />

      <motion.header
        onMouseEnter={() => setIsHeaderHovered(true)}
        onMouseLeave={() => setIsHeaderHovered(false)}
        initial={false}
        animate={{
          y: isHeaderVisible ? 0 : -95,
          opacity: isHeaderVisible ? 1 : 0
        }}
        transition={{
          type: 'spring',
          stiffness: 380,
          damping: 32,
          mass: 0.8
        }}
        className={`sticky top-0 inset-x-0 z-40 liquid-glass-subtle backdrop-blur-xl border-b border-white/10 ${
          !isHeaderVisible ? 'pointer-events-none' : ''
        }`}
      >
        <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 h-16 sm:h-20 flex items-center justify-between gap-4">
        {/* Brand & Section Identity */}
        <div className="flex items-center gap-3">
          <Link to="/" className="flex items-center gap-2 group">
            <span className="text-2xl sm:text-3xl font-black tracking-widest text-white transition-all duration-300 group-hover:scale-105">
              VIBE
            </span>
            <span
              className="w-2.5 h-2.5 rounded-full transition-all duration-300"
              style={{
                backgroundColor: 'var(--theme-accent)',
                boxShadow: `0 0 12px var(--theme-accent)`
              }}
            />
          </Link>

          {/* Section Indicator Badge */}
          <div className="hidden md:flex items-center">
            <span className="text-white/20 mx-2 text-sm font-light">|</span>
            <span
              className="text-[11px] font-bold tracking-wider uppercase px-2.5 py-0.5 rounded-full border border-white/10 bg-white/5"
              style={{ color: 'var(--theme-accent)' }}
            >
              {themeConfig.tag}
            </span>
          </div>
        </div>

        {/* Global Search Bar with Live Suggestions */}
        <div ref={searchRef} className="relative flex-1 max-w-md mx-2 sm:mx-4">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/50" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => { if (suggestions.length > 0) setShowSuggestions(true); }}
              placeholder="Search movies, anime, music, games..."
              className="
                w-full pl-10 pr-9 py-2 sm:py-2.5 rounded-full text-xs sm:text-sm
                liquid-glass text-white placeholder-white/40
                focus:outline-none focus:ring-1 focus:ring-white/30 transition-all
              "
              style={{ borderColor: showSuggestions ? 'var(--theme-accent)' : undefined }}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </form>

          {/* Suggestions Dropdown */}
          {showSuggestions && suggestions.length > 0 && (
            <div className="
              absolute top-full left-0 right-0 mt-2 z-50
              liquid-glass-elevated rounded-2xl p-2 border border-white/15
              shadow-2xl overflow-hidden
            ">
              <div className="text-[10px] font-semibold tracking-wider text-white/40 uppercase px-3 py-1.5 border-b border-white/10">
                Quick Results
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
            </div>
          )}
        </div>

        {/* User Profile & Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Full Screen Toggle Button */}
          <button
            onClick={toggleFullscreen}
            className="flex items-center gap-1.5 px-3 py-1.5 sm:py-2 rounded-xl liquid-glass border border-white/10 hover:border-white/30 text-white/80 hover:text-white transition-all text-xs font-semibold group"
            title={isFullscreen ? 'Exit Full Screen' : 'Enter Full Screen of Browser'}
            aria-label="Toggle Full Screen"
          >
            {isFullscreen ? (
              <Minimize className="w-4 h-4 text-[#FFC900] group-hover:scale-110 transition-transform" />
            ) : (
              <Maximize className="w-4 h-4 group-hover:scale-110 transition-transform" />
            )}
            <span className="hidden lg:inline">{isFullscreen ? 'Exit Fullscreen' : 'Full Screen'}</span>
          </button>

          {user ? (
            <div ref={profileRef} className="relative">
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-2 p-1.5 rounded-full liquid-glass border border-white/15 hover:border-white/30 transition-all"
              >
                <img
                  src={user.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'}
                  alt={user.name}
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover"
                />
                <span className="text-xs font-semibold text-white max-w-[90px] truncate hidden sm:inline">
                  {user.name.split(' ')[0]}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-white/60 mr-1" />
              </button>

              {/* Profile Dropdown */}
              {profileOpen && (
                <div className="
                  absolute right-0 mt-2 w-56 z-50
                  liquid-glass-elevated rounded-2xl p-2 border border-white/15
                  shadow-2xl animate-in fade-in zoom-in-95 duration-150
                ">
                  <div className="px-3 py-2 border-b border-white/10 mb-1">
                    <p className="text-sm font-bold text-white truncate">{user.name}</p>
                    <p className="text-[11px] text-white/50 truncate">{user.email}</p>
                    <span
                      className="inline-block mt-1 text-[10px] font-bold uppercase px-2 py-0.5 rounded-full"
                      style={{
                        backgroundColor: 'var(--theme-accent)',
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
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="px-3.5 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm font-semibold rounded-xl liquid-glass text-white hover:bg-white/15 transition-all"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="hidden sm:inline-flex px-4 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all"
                style={{
                  backgroundColor: 'var(--theme-accent)',
                  color: currentTheme === 'home' ? '#08090B' : '#FFFFFF',
                  boxShadow: `0 0 15px var(--theme-glow)`
                }}
              >
                Join VIBE
              </Link>
            </div>
          )}
        </div>
      </div>
    </motion.header>
  </>
);
};

export default Header;
