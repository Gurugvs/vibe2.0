import React, { useState, useEffect, useRef } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Users,
  Film,
  Tv,
  Music,
  Gamepad2,
  Sliders,
  FolderTree,
  Radio,
  BarChart3,
  Shield,
  Settings,
  History,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Lock,
  Mail,
  ArrowUpRight,
  Key,
  Globe,
  Plus,
  Search,
  Command,
  ChevronDown,
  Sparkles,
  ExternalLink,
  Activity
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import API from '../../services/api';
import AdminCommandPalette from '../../components/admin/AdminCommandPalette';

// Grouped navigation structure for enterprise administration with keyboard shortcuts
const ADMIN_NAV_GROUPS = [
  {
    group: 'DASHBOARD',
    items: [
      { path: '/admin', label: 'Overview', icon: LayoutDashboard, exact: true, accent: '#22D3EE', shortcut: 'Alt+1', keyChar: '1' },
      { path: '/admin/analytics', label: 'Analytics', icon: BarChart3, accent: '#38BDF8', shortcut: 'Alt+2', keyChar: '2' },
      { path: '/admin/activity', label: 'Activity Logs', icon: History, accent: '#A78BFA', shortcut: 'Alt+3', keyChar: '3' }
    ]
  },
  {
    group: 'CATALOG MANAGEMENT',
    items: [
      { path: '/admin/movies', label: 'Movies', icon: Film, accent: '#6366F1', countKey: 'totalMovies', shortcut: 'Alt+4', keyChar: '4' },
      { path: '/admin/anime', label: 'Anime', icon: Tv, accent: '#F43F5E', countKey: 'totalAnime', shortcut: 'Alt+5', keyChar: '5' },
      { path: '/admin/music', label: 'Music', icon: Music, accent: '#A855F7', countKey: 'totalMusic', shortcut: 'Alt+6', keyChar: '6' },
      { path: '/admin/games', label: 'Games', icon: Gamepad2, accent: '#22D3EE', countKey: 'totalGames', shortcut: 'Alt+7', keyChar: '7' }
    ]
  },
  {
    group: 'CURATION & FEEDS',
    items: [
      { path: '/admin/homepage', label: 'Homepage Layout', icon: Sliders, accent: '#F59E0B', shortcut: 'Alt+8', keyChar: '8' },
      { path: '/admin/categories', label: 'Categories', icon: FolderTree, accent: '#10B981', shortcut: 'Alt+9', keyChar: '9' },
      { path: '/admin/sources', label: 'Content Sources', icon: Radio, accent: '#EC4899', shortcut: 'Alt+0', keyChar: '0' }
    ]
  },
  {
    group: 'ACCESS & SYSTEM',
    items: [
      { path: '/admin/users', label: 'Users', icon: Users, accent: '#06B6D4', countKey: 'totalUsers', shortcut: 'Alt+U', keyChar: 'u' },
      { path: '/admin/roles', label: 'Roles & Permissions', icon: Shield, accent: '#8B5CF6', shortcut: 'Alt+R', keyChar: 'r' },
      { path: '/admin/settings', label: 'Settings', icon: Settings, accent: '#39FF88', shortcut: 'Alt+S', keyChar: 's' }
    ]
  }
];

const AdminLayout = () => {
  const { user, login, logout, isAdmin, loading } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [liveSiteMenuOpen, setLiveSiteMenuOpen] = useState(false);
  const [createMenuOpen, setCreateMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [catalogStats, setCatalogStats] = useState({});
  const [hoveredNavPath, setHoveredNavPath] = useState(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0, active: false });
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const liveSiteRef = useRef(null);
  const createMenuRef = useRef(null);
  const profileMenuRef = useRef(null);
  const dockRef = useRef(null);

  // Real-time mouse movement animation inside the dynamic island dock
  const handleMouseMove = (e) => {
    if (!dockRef.current) return;
    const rect = dockRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setMousePos({ x, y, active: true });

    // Subtle 3D dynamic island tilt physics
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    const rotY = ((x - centerX) / centerX) * 5;
    const rotX = -((y - centerY) / centerY) * 5;
    setTilt({ rotateX: rotX, rotateY: rotY });
  };

  const handleMouseLeave = () => {
    setMousePos((prev) => ({ ...prev, active: false }));
    setTilt({ rotateX: 0, rotateY: 0 });
    setHoveredNavPath(null);
    setIsHovered(false);
  };

  // Keyboard Shortcuts preferences (synced with Admin Settings in real-time)
  const [shortcutsConfig, setShortcutsConfig] = useState(() => {
    try {
      const saved = localStorage.getItem('vibe_admin_shortcuts_config');
      return saved ? JSON.parse(saved) : {
        enableShortcuts: true,
        showSidebarShortcutBadges: false,
        enableHoverShortcuts: true
      };
    } catch (e) {
      return {
        enableShortcuts: true,
        showSidebarShortcutBadges: false,
        enableHoverShortcuts: true
      };
    }
  });

  useEffect(() => {
    const handleShortcutsUpdate = (e) => {
      if (e.detail) {
        setShortcutsConfig(e.detail);
      } else {
        try {
          const saved = localStorage.getItem('vibe_admin_shortcuts_config');
          if (saved) setShortcutsConfig(JSON.parse(saved));
        } catch (err) {}
      }
    };
    window.addEventListener('vibe-shortcuts-updated', handleShortcutsUpdate);
    return () => window.removeEventListener('vibe-shortcuts-updated', handleShortcutsUpdate);
  }, []);

  // Dedicated in-portal admin login state
  const [adminEmail, setAdminEmail] = useState('admin@vibe.io');
  const [adminPassword, setAdminPassword] = useState('VibeAdmin2026!');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Fetch catalog stats for badge counts in dock
  useEffect(() => {
    if (user && isAdmin) {
      API.get('/admin/dashboard')
        .then((res) => {
          if (res.data?.success && res.data?.data?.stats) {
            setCatalogStats(res.data.data.stats);
          }
        })
        .catch(() => {});
    }
  }, [user, isAdmin, location.pathname]);

  // Global Keyboard Shortcuts (Alt+1..Alt+0, Alt+U, Alt+R, Alt+S, Alt+H, Ctrl+K)
  useEffect(() => {
    if (!shortcutsConfig.enableShortcuts) return;

    const handleKeyDown = (e) => {
      const targetTag = e.target.tagName ? e.target.tagName.toLowerCase() : '';
      const isInput = targetTag === 'input' || targetTag === 'textarea' || targetTag === 'select' || e.target.isContentEditable;

      // Command Palette: Ctrl+K or Cmd+K
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
        return;
      }

      if (isInput) return;

      // Direct Alt shortcuts for instant module switching
      if (e.altKey && !e.ctrlKey && !e.metaKey) {
        const key = e.key.toLowerCase();

        if (key === 'h') {
          e.preventDefault();
          navigate('/');
          return;
        }

        const matchItem = ADMIN_NAV_GROUPS.flatMap(g => g.items).find(
          item => item.keyChar && item.keyChar.toLowerCase() === key
        );

        if (matchItem) {
          e.preventDefault();
          navigate(matchItem.path);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigate, shortcutsConfig.enableShortcuts]);

  // Close dropdown menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (liveSiteRef.current && !liveSiteRef.current.contains(e.target)) {
        setLiveSiteMenuOpen(false);
      }
      if (createMenuRef.current && !createMenuRef.current.contains(e.target)) {
        setCreateMenuOpen(false);
      }
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target)) {
        setProfileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleAdminLogin = async (e) => {
    e.preventDefault();
    setLoginLoading(true);
    setLoginError('');
    try {
      await login(adminEmail, adminPassword);
    } catch (err) {
      setLoginError(err.response?.data?.message || err.message || 'Authentication failed');
    } finally {
      setLoginLoading(false);
    }
  };

  const handleQuickDemoAdmin = async () => {
    setLoginLoading(true);
    setLoginError('');
    try {
      await login('admin@vibe.io', 'VibeAdmin2026!');
    } catch (err) {
      setLoginError('Could not sign in with demo admin credentials');
    } finally {
      setLoginLoading(false);
    }
  };

  // Compute current page label for breadcrumb and active accent color (unconditional)
  const currentNav = ADMIN_NAV_GROUPS.flatMap(g => g.items).find(item =>
    item.exact ? location.pathname === item.path : location.pathname.startsWith(item.path)
  ) || ADMIN_NAV_GROUPS[0].items[0];

  const activeColor = currentNav.accent || '#22D3EE';

  // 1. Session verification in progress on page refresh
  if (loading) {
    return (
      <div className="min-h-screen bg-[#06080D] flex items-center justify-center p-4">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center shadow-[0_0_30px_rgba(57,255,136,0.25)]">
              <ShieldCheck className="w-7 h-7 text-[#39FF88]" />
            </div>
            <div className="absolute inset-0 rounded-2xl border-2 border-emerald-400/40 animate-ping opacity-25" />
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <p className="text-xs font-mono font-bold text-emerald-400 tracking-widest uppercase">
              Connecting to VIBE Control...
            </p>
          </div>
        </div>
      </div>
    );
  }

  // 2. If visitor is not authenticated or lacks admin permissions, show Emerald Admin Login
  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen bg-[#000000] text-white flex items-center justify-center p-4">
        <div className="w-full max-w-md p-8 rounded-3xl bg-black border border-[#6D8F63]/40 shadow-2xl space-y-6 relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-transparent via-[#39FF88] to-transparent" />

          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-[#39FF88]/15 border border-[#39FF88]/40 text-[#39FF88] mx-auto flex items-center justify-center shadow-glow-emerald">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-black text-white tracking-wider">VIBE CONTROL PORTAL</h1>
            <p className="text-xs text-[#6D8F63]">Authorized Administration & Platform Operations</p>
          </div>

          {loginError && (
            <div className="p-3 rounded-xl bg-red-500/20 border border-red-500/40 text-red-300 text-xs font-semibold">
              {loginError}
            </div>
          )}

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#6D8F63] mb-1.5 uppercase font-mono">
                Administrator Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                <input
                  type="email"
                  required
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-[#6D8F63]/30 text-sm text-white focus:outline-none focus:border-[#39FF88]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#6D8F63] mb-1.5 uppercase font-mono">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                <input
                  type="password"
                  required
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/5 border border-[#6D8F63]/30 text-sm text-white focus:outline-none focus:border-[#39FF88]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full py-3 rounded-xl bg-[#39FF88] text-black font-extrabold text-sm shadow-glow-emerald hover:bg-[#52ff97] transition-all"
            >
              {loginLoading ? 'Authenticating...' : 'Enter Admin Control Panel'}
            </button>
          </form>

          {/* 1-Click Instant Demo Access */}
          <div className="pt-4 border-t border-white/10 text-center space-y-2">
            <span className="text-[10px] text-[#6D8F63] uppercase tracking-wider block font-mono">
              Quick 1-Click Evaluation
            </span>
            <button
              type="button"
              onClick={handleQuickDemoAdmin}
              disabled={loginLoading}
              className="w-full py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-[#39FF88] border border-[#39FF88]/40 text-xs font-mono font-bold flex items-center justify-center gap-2 transition-all"
            >
              <Key className="w-4 h-4" />
              <span>Instant Super Admin Access (Alexander Vance)</span>
            </button>
          </div>

          <div className="text-center pt-2">
            <Link to="/" className="text-xs text-neutral-400 hover:text-white flex items-center justify-center gap-1">
              <span>&larr; Return to Public Website</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#06080D] text-white flex flex-col relative overflow-x-hidden">
      {/* 1. UNIVERSAL COMMAND PALETTE MODAL (CTRL+K) */}
      <AdminCommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
      />

      {/* 2. TOP HEADER CONTROL HUB */}
      <header className="h-20 flex items-center justify-between px-6 sm:px-8 border-b border-white/[0.08] bg-[#090C13]/85 backdrop-blur-xl sticky top-0 z-30">
        {/* Left: Brand Pill, Breadcrumbs & Page Title */}
        <div className="flex items-center gap-3">
          <Link to="/admin" className="flex items-center gap-2.5 group">
            <span className="text-2xl font-black tracking-widest text-white group-hover:text-emerald-400 transition-colors">
              VIBE
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-mono tracking-wider shadow-[0_0_12px_rgba(57,255,136,0.15)]">
              CONTROL
            </span>
          </Link>

          <div className="h-4 w-[1px] bg-white/15 mx-1" />

          <div>
            <div className="flex items-center gap-2 text-[11px] font-mono text-white/40 mb-0.5">
              <span className="hover:text-white transition-colors cursor-pointer" onClick={() => navigate('/admin')}>
                ADMIN
              </span>
              <span>/</span>
              <span className="text-emerald-400 font-bold">{currentNav?.label || 'Platform'}</span>
            </div>
            <h2 className="text-base sm:text-lg font-black text-white tracking-tight flex items-center gap-2">
              <span>{currentNav?.label || 'Platform Administration'}</span>
            </h2>
          </div>
        </div>

        {/* Center: Command Palette Trigger Button */}
        <div className="hidden md:flex items-center max-w-xs w-full mx-4">
          <button
            onClick={() => setCommandPaletteOpen(true)}
            className="w-full flex items-center justify-between px-3.5 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.07] border border-white/[0.08] text-xs text-white/50 hover:text-white transition-all group"
          >
            <div className="flex items-center gap-2 truncate">
              <Search className="w-3.5 h-3.5 text-emerald-400 group-hover:scale-110 transition-transform" />
              <span className="truncate">Search controls, movies, anime...</span>
            </div>
            <kbd className="px-1.5 py-0.5 text-[10px] font-mono rounded bg-white/10 text-white/60 flex-shrink-0">
              Ctrl+K
            </kbd>
          </button>
        </div>

        {/* Right: Quick Action Hub & Live Site Switcher */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Quick "+ Create" Speed Dial Dropdown */}
          <div className="relative" ref={createMenuRef}>
            <button
              onClick={() => setCreateMenuOpen(!createMenuOpen)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 text-xs font-bold border border-emerald-500/30 transition-all shadow-[0_0_15px_rgba(57,255,136,0.1)] active:scale-95"
            >
              <Plus className="w-3.5 h-3.5 text-emerald-400" />
              <span>Create</span>
              <ChevronDown className="w-3 h-3 opacity-60" />
            </button>

            <AnimatePresence>
              {createMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 8 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                  className="absolute right-0 top-full mt-2 w-48 p-1.5 rounded-2xl bg-[#0A0D14]/95 backdrop-blur-2xl border border-emerald-500/30 shadow-2xl z-50 text-xs space-y-0.5"
                >
                  <Link
                    to="/admin/movies?create=true"
                    onClick={() => setCreateMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-white/80 hover:text-white hover:bg-white/[0.06] transition-colors"
                  >
                    <Film className="w-4 h-4 text-[#6366F1]" />
                    <span>Add Movie</span>
                  </Link>
                  <Link
                    to="/admin/anime?create=true"
                    onClick={() => setCreateMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-white/80 hover:text-white hover:bg-white/[0.06] transition-colors"
                  >
                    <Tv className="w-4 h-4 text-[#F43F5E]" />
                    <span>Add Anime</span>
                  </Link>
                  <Link
                    to="/admin/music?create=true"
                    onClick={() => setCreateMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-white/80 hover:text-white hover:bg-white/[0.06] transition-colors"
                  >
                    <Music className="w-4 h-4 text-[#A855F7]" />
                    <span>Add Music Track</span>
                  </Link>
                  <Link
                    to="/admin/games?create=true"
                    onClick={() => setCreateMenuOpen(false)}
                    className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-white/80 hover:text-white hover:bg-white/[0.06] transition-colors"
                  >
                    <Gamepad2 className="w-4 h-4 text-[#22D3EE]" />
                    <span>Add Game</span>
                  </Link>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Quick Live Site Switcher Dropdown */}
          <div className="relative" ref={liveSiteRef}>
            <button
              onClick={() => setLiveSiteMenuOpen(!liveSiteMenuOpen)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-white/80 hover:text-white text-xs font-semibold border border-white/[0.08] transition-all"
              title="Switch between Public Live Portals"
            >
              <Globe className="w-3.5 h-3.5 text-emerald-400" />
              <span className="hidden sm:inline">Live Site</span>
              <ChevronDown className="w-3 h-3 opacity-60" />
            </button>

            <AnimatePresence>
              {liveSiteMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 8 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                  className="absolute right-0 top-full mt-2 w-52 p-1.5 rounded-2xl bg-[#0A0D14]/95 backdrop-blur-2xl border border-white/15 shadow-2xl z-50 text-xs space-y-1"
                >
                  <div className="px-3 py-1.5 text-[10px] font-mono text-white/40 uppercase tracking-wider border-b border-white/10">
                    Public Viewports
                  </div>
                  <Link
                    to="/"
                    onClick={() => setLiveSiteMenuOpen(false)}
                    className="flex items-center justify-between px-3 py-2 rounded-xl text-white/80 hover:text-white hover:bg-white/[0.06] transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-[#FFC900]" />
                      <span>Homepage</span>
                    </div>
                    <ArrowUpRight className="w-3 h-3 opacity-50" />
                  </Link>
                  <Link
                    to="/movies"
                    onClick={() => setLiveSiteMenuOpen(false)}
                    className="flex items-center justify-between px-3 py-2 rounded-xl text-white/80 hover:text-white hover:bg-white/[0.06] transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <Film className="w-4 h-4 text-[#6366F1]" />
                      <span>Movies Hub</span>
                    </div>
                    <ArrowUpRight className="w-3 h-3 opacity-50" />
                  </Link>
                  <Link
                    to="/anime"
                    onClick={() => setLiveSiteMenuOpen(false)}
                    className="flex items-center justify-between px-3 py-2 rounded-xl text-white/80 hover:text-white hover:bg-white/[0.06] transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <Tv className="w-4 h-4 text-[#F43F5E]" />
                      <span>Anime Portal</span>
                    </div>
                    <ArrowUpRight className="w-3 h-3 opacity-50" />
                  </Link>
                  <Link
                    to="/music"
                    onClick={() => setLiveSiteMenuOpen(false)}
                    className="flex items-center justify-between px-3 py-2 rounded-xl text-white/80 hover:text-white hover:bg-white/[0.06] transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <Music className="w-4 h-4 text-[#A855F7]" />
                      <span>Music Player</span>
                    </div>
                    <ArrowUpRight className="w-3 h-3 opacity-50" />
                  </Link>
                  <Link
                    to="/games"
                    onClick={() => setLiveSiteMenuOpen(false)}
                    className="flex items-center justify-between px-3 py-2 rounded-xl text-white/80 hover:text-white hover:bg-white/[0.06] transition-colors"
                  >
                    <div className="flex items-center gap-2">
                      <Gamepad2 className="w-4 h-4 text-[#22D3EE]" />
                      <span>Games Arcade</span>
                    </div>
                    <ArrowUpRight className="w-3 h-3 opacity-50" />
                  </Link>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* System Radar Indicator */}
          <span className="hidden lg:inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-mono font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 shadow-[0_0_15px_rgba(57,255,136,0.1)]">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            SYSTEM ACTIVE
          </span>
        </div>
      </header>

      {/* 3. MAIN ENTERPRISE CONTENT AREA */}
      <main className="flex-1 w-full min-w-0 flex flex-col pb-36 overflow-y-auto">
        <div className="p-6 sm:p-8 flex-1 max-w-[1600px] w-full mx-auto min-h-[calc(100vh-5rem)] flex flex-col">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="w-full flex-1 flex flex-col"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      {/* 4. FLOATING BOTTOM DYNAMIC ISLAND TASK DOCK */}
      <div className="fixed bottom-4 sm:bottom-6 left-1/2 -translate-x-1/2 z-50 select-none max-w-[calc(100vw-1.5rem)]">
        {/* Ambient Glowing Halo Behind the Island Dock */}
        <motion.div
          animate={{
            opacity: isHovered ? 0.45 : 0.28,
            scale: isHovered ? 1.04 : 1
          }}
          transition={{ duration: 0.5 }}
          className="absolute -inset-2 rounded-full blur-2xl pointer-events-none transition-colors duration-500"
          style={{ backgroundColor: activeColor }}
        />

        {/* Dynamic Island Pill with Interactive 3D Tilt & Mouse Move Animation */}
        <motion.div
          ref={dockRef}
          onMouseMove={handleMouseMove}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={handleMouseLeave}
          animate={{
            rotateX: tilt.rotateX,
            rotateY: tilt.rotateY,
            scale: isHovered ? 1.02 : 1
          }}
          transition={{
            type: 'spring',
            stiffness: 400,
            damping: 30,
            mass: 0.6
          }}
          style={{ transformStyle: 'preserve-3d' }}
          className="
            relative flex items-center gap-1 sm:gap-1.5
            p-1.5 sm:p-2
            bg-[#000000]/92 backdrop-blur-3xl
            border border-white/15 rounded-full
            shadow-[0_20px_50px_rgba(0,0,0,0.85),0_0_35px_rgba(34,211,238,0.12)]
            overflow-visible
          "
        >
          {/* Top Specular Liquid Glass Highlight Ridge */}
          <div className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-white/40 to-transparent pointer-events-none rounded-full z-10" />

          {/* Real-Time Mouse Spotlight Glowing Animation */}
          <div
            className="pointer-events-none absolute inset-0 rounded-full transition-opacity duration-300 z-0 overflow-hidden"
            style={{ opacity: mousePos.active ? 1 : 0 }}
          >
            <div
              className="w-full h-full transition-transform duration-75 ease-out"
              style={{
                background: `radial-gradient(140px circle at ${mousePos.x}px ${mousePos.y}px, ${activeColor}55, transparent 75%)`
              }}
            />
          </div>

          {/* Living Liquid Glass Background Layer */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-full -z-10">
            <div
              className="absolute -top-8 -right-6 w-32 h-32 rounded-full blur-2xl opacity-30 transition-colors duration-700 animate-liquid-blob-1"
              style={{ backgroundColor: activeColor }}
            />
            <div className="absolute -bottom-8 -left-6 w-36 h-36 rounded-full bg-emerald-500/25 blur-2xl pointer-events-none animate-liquid-blob-2" />
            <div className="w-full h-full bg-gradient-to-r from-transparent via-white/[0.05] to-transparent animate-glass-sheen" />
          </div>

          {/* Horizontal Dock Navigation Items Container (Scrollable on small viewports) */}
          <div className="flex items-center gap-1 sm:gap-1.5 overflow-x-auto no-scrollbar relative z-10 px-1 py-0.5">
            {/* 1. BRAND V LOGO PILL */}
            <div className="relative">
              <Link
                to="/admin"
                onMouseEnter={() => setHoveredNavPath('brand-v')}
                onMouseLeave={() => setHoveredNavPath(null)}
                className="relative group flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/[0.08] hover:bg-emerald-500/20 border border-white/15 hover:border-emerald-500/40 transition-all shadow-md active:scale-95 flex-shrink-0"
                title="VIBE Control Dashboard"
              >
                <span className="text-base font-black tracking-wider text-white group-hover:text-emerald-400 transition-colors">V</span>
                <span className="absolute bottom-1 w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#39FF88]" />
              </Link>

              {/* Brand Tooltip */}
              <AnimatePresence>
                {hoveredNavPath === 'brand-v' && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.9 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 25 }}
                    className="absolute bottom-full mb-3 left-1/2 -translate-x-1/2 z-50 px-3 py-1.5 rounded-2xl bg-[#050811]/95 backdrop-blur-3xl border border-white/20 shadow-[0_12px_35px_rgba(0,0,0,0.95)] flex items-center gap-2 whitespace-nowrap pointer-events-none text-xs font-bold text-white"
                  >
                    <span className="text-emerald-400">VIBE Control</span>
                    <kbd className="px-1.5 py-0.5 text-[9px] font-mono text-emerald-300 bg-white/10 border border-white/15 rounded-md">
                      Alt+1
                    </kbd>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Glass Divider */}
            <div className="w-[1px] h-5 bg-white/15 mx-0.5 sm:mx-1 flex-shrink-0" />

            {/* 2. GROUPED NAVIGATION MODULES */}
            {ADMIN_NAV_GROUPS.map((group, groupIdx) => (
              <React.Fragment key={group.group}>
                {groupIdx > 0 && (
                  <div className="w-[1px] h-5 bg-white/15 mx-0.5 sm:mx-1 flex-shrink-0" />
                )}
                <div className="flex items-center gap-1 sm:gap-1.5 flex-shrink-0">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = item.exact
                      ? location.pathname === item.path
                      : location.pathname.startsWith(item.path);

                    const count = item.countKey ? catalogStats[item.countKey] : null;
                    const itemAccent = item.accent || '#22D3EE';

                    return (
                      <div
                        key={item.path}
                        className="relative"
                        onMouseEnter={() => setHoveredNavPath(item.path)}
                        onMouseLeave={() => setHoveredNavPath(null)}
                      >
                        <Link
                          to={item.path}
                          className="relative flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full select-none group transition-all duration-200"
                        >
                          {/* Active Gliding Capsule with Spring Physics (Matching First Image) */}
                          {isActive && (
                            <motion.div
                              layoutId="adminBottomActiveCapsule"
                              transition={{
                                type: 'spring',
                                stiffness: 350,
                                damping: 28,
                                mass: 0.8
                              }}
                              className="absolute inset-0 rounded-full shadow-md"
                              style={{
                                backgroundColor: itemAccent,
                                boxShadow: `0 0 20px ${itemAccent}95, 0 0 40px ${itemAccent}40, inset 0 1px 1px rgba(255, 255, 255, 0.5)`
                              }}
                            />
                          )}

                          {/* Inactive Hover Indicator */}
                          {hoveredNavPath === item.path && !isActive && (
                            <motion.div
                              layoutId="adminBottomHoverCapsule"
                              transition={{
                                type: 'spring',
                                stiffness: 350,
                                damping: 28,
                                mass: 0.8
                              }}
                              className="absolute inset-0 rounded-full bg-white/10"
                            />
                          )}

                          {/* Minimal Icon with Scale */}
                          <motion.div
                            whileHover={{ scale: 1.25, y: -2 }}
                            whileTap={{ scale: 0.9 }}
                            transition={{ type: 'spring', stiffness: 450, damping: 18 }}
                            className="relative z-10 flex items-center justify-center flex-shrink-0"
                          >
                            <Icon
                              className="w-4 h-4 sm:w-[18px] sm:h-[18px] transition-colors"
                              style={{
                                color: isActive
                                  ? '#08090B'
                                  : hoveredNavPath === item.path
                                  ? '#FFFFFF'
                                  : 'rgba(255, 255, 255, 0.7)'
                              }}
                            />
                          </motion.div>
                        </Link>

                        {/* Dynamic Island Tooltip Above Hovered Item */}
                        <AnimatePresence>
                          {hoveredNavPath === item.path && (
                            <motion.div
                              initial={{ opacity: 0, y: 8, scale: 0.9 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={{ opacity: 0, y: 8, scale: 0.9 }}
                              transition={{ type: 'spring', stiffness: 450, damping: 25 }}
                              className="
                                absolute bottom-full mb-3 left-1/2 -translate-x-1/2 z-50
                                px-3.5 py-2 rounded-2xl
                                bg-[#050811]/95 backdrop-blur-3xl
                                border border-white/20
                                shadow-[0_12px_35px_rgba(0,0,0,0.95)]
                                flex items-center gap-2.5 whitespace-nowrap pointer-events-none
                              "
                            >
                              <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/40 to-transparent pointer-events-none rounded-t-2xl" />
                              <span
                                className="w-2 h-2 rounded-full shadow-sm"
                                style={{ backgroundColor: itemAccent }}
                              />
                              <div className="flex flex-col text-left">
                                <span className="text-[9px] font-mono font-bold text-white/40 uppercase tracking-wider">{group.group}</span>
                                <span className="text-xs font-bold text-white tracking-wide">{item.label}</span>
                              </div>
                              {count !== null && count !== undefined && (
                                <span
                                  className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold"
                                  style={{
                                    backgroundColor: `${itemAccent}25`,
                                    color: itemAccent,
                                    border: `1px solid ${itemAccent}40`
                                  }}
                                >
                                  {count}
                                </span>
                              )}
                              {item.shortcut && (
                                <kbd className="ml-0.5 px-1.5 py-0.5 text-[9px] font-mono font-bold text-emerald-300 bg-white/10 border border-white/15 rounded-md shadow-inner">
                                  {item.shortcut}
                                </kbd>
                              )}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    );
                  })}
                </div>
              </React.Fragment>
            ))}

            {/* Glass Divider */}
            <div className="w-[1px] h-5 bg-white/15 mx-0.5 sm:mx-1 flex-shrink-0" />

            {/* 3. SWITCH TO LIVE SITE (GLOBE) */}
            <div className="relative flex-shrink-0">
              <Link
                to="/"
                onMouseEnter={() => setHoveredNavPath('live-site-btn')}
                onMouseLeave={() => setHoveredNavPath(null)}
                className="relative flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/25 transition-all shadow-sm group active:scale-95"
                title="Switch to Live Public Site (Alt+H)"
              >
                <Globe className="w-4 h-4 text-emerald-400 group-hover:rotate-45 transition-transform" />
              </Link>

              {/* Live Site Tooltip */}
              <AnimatePresence>
                {hoveredNavPath === 'live-site-btn' && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.9 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 25 }}
                    className="
                      absolute bottom-full mb-3 left-1/2 -translate-x-1/2 z-50
                      px-3.5 py-2 rounded-2xl
                      bg-[#050811]/95 backdrop-blur-3xl
                      border border-emerald-500/30
                      shadow-[0_12px_35px_rgba(0,0,0,0.95)]
                      flex items-center gap-2.5 whitespace-nowrap pointer-events-none text-xs font-bold text-emerald-300
                    "
                  >
                    <Globe className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Switch to Live Site</span>
                    <kbd className="px-1.5 py-0.5 text-[9px] font-mono rounded-md bg-white/10 text-emerald-300 border border-white/15 shadow-inner">
                      Alt+H
                    </kbd>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* 4. USER PROFILE AVATAR & QUICK CONTROLS */}
            <div className="relative flex-shrink-0" ref={profileMenuRef}>
              <button
                onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                onMouseEnter={() => setHoveredNavPath('profile-btn')}
                onMouseLeave={() => setHoveredNavPath(null)}
                className="relative flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white/[0.04] border border-white/15 hover:border-emerald-400/50 transition-all cursor-pointer active:scale-95"
              >
                <img
                  src={user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'}
                  alt={user.name}
                  className="w-7 h-7 sm:w-8 sm:h-8 rounded-full object-cover border border-emerald-400/40 shadow-sm"
                />
                <span className="absolute bottom-1 right-1 w-2 h-2 rounded-full bg-emerald-400 border border-black shadow-[0_0_6px_#39FF88]" />
              </button>

              {/* Profile Tooltip on hover (when menu not open) */}
              <AnimatePresence>
                {hoveredNavPath === 'profile-btn' && !profileMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.9 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 25 }}
                    className="
                      absolute bottom-full mb-3 right-0 z-50
                      px-3.5 py-2 rounded-2xl
                      bg-[#000000]/95 backdrop-blur-3xl
                      border border-white/20
                      shadow-[0_12px_35px_rgba(0,0,0,0.9)]
                      flex items-center gap-3 whitespace-nowrap pointer-events-none
                    "
                  >
                    <div className="text-left">
                      <p className="text-xs font-bold text-white">{user.name}</p>
                      <p className="text-[10px] text-emerald-400 uppercase font-mono font-bold">{user.role}</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Profile Popover Menu (when clicked) */}
              <AnimatePresence>
                {profileMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 8 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 8 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                    className="absolute right-0 bottom-full mb-3 w-56 p-2 rounded-2xl bg-[#070A10]/95 backdrop-blur-2xl border border-white/15 shadow-2xl z-50 text-xs space-y-2"
                  >
                    <div className="flex items-center gap-2.5 p-2 rounded-xl bg-white/[0.04] border border-white/[0.06]">
                      <img
                        src={user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'}
                        alt=""
                        className="w-9 h-9 rounded-full object-cover border border-emerald-400"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="font-bold text-white truncate">{user.name}</p>
                        <p className="text-[10px] text-emerald-400 uppercase font-mono font-bold">{user.role}</p>
                      </div>
                    </div>
                    <Link
                      to="/admin/settings"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 rounded-xl text-white/80 hover:text-white hover:bg-white/[0.06] transition-colors"
                    >
                      <Settings className="w-4 h-4 text-emerald-400" />
                      <span>Admin Settings</span>
                    </Link>
                    <button
                      onClick={logout}
                      className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors font-semibold"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default AdminLayout;
