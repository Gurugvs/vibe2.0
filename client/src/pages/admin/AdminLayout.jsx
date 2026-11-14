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

// Grouped navigation structure for enterprise administration
const ADMIN_NAV_GROUPS = [
  {
    group: 'DASHBOARD',
    items: [
      { path: '/admin', label: 'Overview', icon: LayoutDashboard, exact: true },
      { path: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
      { path: '/admin/activity', label: 'Activity Logs', icon: History }
    ]
  },
  {
    group: 'CATALOG MANAGEMENT',
    items: [
      { path: '/admin/movies', label: 'Movies', icon: Film, accent: '#6366F1', countKey: 'totalMovies' },
      { path: '/admin/anime', label: 'Anime', icon: Tv, accent: '#F43F5E', countKey: 'totalAnime' },
      { path: '/admin/music', label: 'Music', icon: Music, accent: '#A855F7', countKey: 'totalMusic' },
      { path: '/admin/games', label: 'Games', icon: Gamepad2, accent: '#22D3EE', countKey: 'totalGames' }
    ]
  },
  {
    group: 'CURATION & FEEDS',
    items: [
      { path: '/admin/homepage', label: 'Homepage Layout', icon: Sliders },
      { path: '/admin/categories', label: 'Categories', icon: FolderTree },
      { path: '/admin/sources', label: 'Content Sources', icon: Radio }
    ]
  },
  {
    group: 'ACCESS & SYSTEM',
    items: [
      { path: '/admin/users', label: 'Users', icon: Users, countKey: 'totalUsers' },
      { path: '/admin/roles', label: 'Roles & Permissions', icon: Shield },
      { path: '/admin/settings', label: 'Settings', icon: Settings }
    ]
  }
];

const AdminLayout = () => {
  const { user, login, logout, isAdmin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [liveSiteMenuOpen, setLiveSiteMenuOpen] = useState(false);
  const [createMenuOpen, setCreateMenuOpen] = useState(false);
  const [catalogStats, setCatalogStats] = useState({});

  const liveSiteRef = useRef(null);
  const createMenuRef = useRef(null);

  // Dedicated in-portal admin login state
  const [adminEmail, setAdminEmail] = useState('admin@vibe.io');
  const [adminPassword, setAdminPassword] = useState('VibeAdmin2026!');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Fetch catalog stats for badge counts in sidebar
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

  // Global Ctrl+K / Cmd+K Command Palette shortcut
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Close dropdown menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (liveSiteRef.current && !liveSiteRef.current.contains(e.target)) {
        setLiveSiteMenuOpen(false);
      }
      if (createMenuRef.current && !createMenuRef.current.contains(e.target)) {
        setCreateMenuOpen(false);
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

  // If visitor is not authenticated or lacks admin permissions, show Emerald Admin Login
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

  // Compute current page label for breadcrumb
  const currentNav = ADMIN_NAV_GROUPS.flatMap(g => g.items).find(item =>
    item.exact ? location.pathname === item.path : location.pathname.startsWith(item.path)
  );

  return (
    <div className="min-h-screen bg-[#06080D] text-white flex">
      {/* 1. UNIVERSAL COMMAND PALETTE MODAL (CTRL+K) */}
      <AdminCommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
      />

      {/* 2. LEFT SIDEBAR (Liquid Obsidian Glass & Emerald Accent) */}
      <aside
        className={`
          relative flex-shrink-0 z-30 transition-all duration-300
          border-r border-white/[0.08] bg-[#090C13]/95 backdrop-blur-2xl
          flex flex-col justify-between
          ${collapsed ? 'w-20' : 'w-72'}
        `}
      >
        <div className="overflow-y-auto max-h-[85vh] pr-1 select-none">
          {/* Brand Header */}
          <div className="h-20 flex items-center justify-between px-5 border-b border-white/[0.08] sticky top-0 bg-[#090C13]/95 backdrop-blur-md z-10">
            {!collapsed && (
              <Link to="/admin" className="flex items-center gap-2.5 group">
                <span className="text-2xl font-black tracking-widest text-white group-hover:text-emerald-400 transition-colors">
                  VIBE
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-mono tracking-wider shadow-[0_0_12px_rgba(57,255,136,0.15)]">
                  CONTROL
                </span>
              </Link>
            )}
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="p-2 rounded-xl text-white/50 hover:text-emerald-400 hover:bg-white/5 mx-auto transition-colors"
              title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
            >
              {collapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
            </button>
          </div>

          {/* Quick Search Launcher Button inside Sidebar */}
          {!collapsed && (
            <div className="p-3 pb-1">
              <button
                onClick={() => setCommandPaletteOpen(true)}
                className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-xs text-white/50 hover:text-white transition-all group shadow-sm"
              >
                <div className="flex items-center gap-2">
                  <Search className="w-3.5 h-3.5 text-emerald-400 group-hover:scale-110 transition-transform" />
                  <span>Quick Actions...</span>
                </div>
                <kbd className="px-1.5 py-0.5 text-[10px] font-mono rounded bg-white/10 text-white/60">
                  Ctrl+K
                </kbd>
              </button>
            </div>
          )}

          {/* Grouped Navigation */}
          <nav className="p-3 space-y-5">
            {ADMIN_NAV_GROUPS.map((group) => (
              <div key={group.group} className="space-y-1">
                {!collapsed && (
                  <p className="px-3 text-[10px] font-bold tracking-widest text-white/40 uppercase font-mono mb-2">
                    {group.group}
                  </p>
                )}
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = item.exact
                    ? location.pathname === item.path
                    : location.pathname.startsWith(item.path);

                  const count = item.countKey ? catalogStats[item.countKey] : null;

                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`
                        group relative flex items-center justify-between px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all
                        ${isActive
                          ? 'bg-emerald-500/15 text-emerald-300 font-bold border border-emerald-500/30 shadow-[0_0_20px_rgba(57,255,136,0.12)]'
                          : 'text-white/60 hover:text-white hover:bg-white/[0.04]'
                        }
                      `}
                      title={collapsed ? item.label : undefined}
                    >
                      {/* Active Indicator Bar on Left */}
                      {isActive && (
                        <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 rounded-r bg-emerald-400 shadow-[0_0_8px_#39FF88]" />
                      )}

                      <div className="flex items-center gap-3 min-w-0">
                        <Icon
                          className={`w-4 h-4 flex-shrink-0 transition-colors ${
                            isActive
                              ? 'text-emerald-400'
                              : item.accent
                              ? 'text-white/50 group-hover:text-white'
                              : 'text-white/50 group-hover:text-emerald-400'
                          }`}
                          style={isActive && item.accent ? { color: item.accent } : undefined}
                        />
                        {!collapsed && <span className="truncate">{item.label}</span>}
                      </div>

                      {/* Live Counter Badge */}
                      {!collapsed && count !== null && count !== undefined && (
                        <span
                          className={`
                            px-2 py-0.5 rounded-full text-[10px] font-mono font-bold transition-all
                            ${
                              isActive
                                ? 'bg-emerald-400/20 text-emerald-300 border border-emerald-400/30'
                                : 'bg-white/[0.06] text-white/50 group-hover:text-white group-hover:bg-white/10'
                            }
                          `}
                        >
                          {count}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>

        {/* Bottom Profile & Direct Public Site Switcher */}
        <div className="p-3 border-t border-white/[0.08] space-y-2 bg-[#090C13]">
          {/* Quick Return to Public Site */}
          <Link
            to="/"
            className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/25 transition-all group shadow-sm"
            title="Go to Live Public Homepage"
          >
            <div className="flex items-center gap-2.5">
              <Globe className="w-4 h-4 text-emerald-400 group-hover:rotate-45 transition-transform" />
              {!collapsed && <span>Switch to Live Site</span>}
            </div>
            {!collapsed && <ArrowUpRight className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100" />}
          </Link>

          {/* User Profile Card */}
          <div className="flex items-center justify-between p-2 rounded-xl bg-white/[0.03] border border-white/[0.06]">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative flex-shrink-0">
                <img
                  src={user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'}
                  alt={user.name}
                  className="w-8 h-8 rounded-full object-cover border border-emerald-400/40 shadow-sm"
                />
                <span className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-emerald-400 border border-black shadow-[0_0_6px_#39FF88]" />
              </div>
              {!collapsed && (
                <div className="min-w-0">
                  <p className="text-xs font-bold text-white truncate">{user.name}</p>
                  <p className="text-[10px] text-emerald-400 uppercase font-mono font-bold tracking-wider">{user.role}</p>
                </div>
              )}
            </div>

            {!collapsed && (
              <button
                onClick={logout}
                className="p-1.5 rounded-lg text-white/40 hover:text-rose-400 hover:bg-white/5 transition-colors"
                title="Sign Out of Admin Control"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* 3. MAIN ENTERPRISE CONTENT AREA */}
      <main className="flex-1 min-w-0 flex flex-col min-h-screen overflow-y-auto bg-[#06080D]">
        {/* Top Header Control Hub */}
        <header className="h-20 flex items-center justify-between px-6 sm:px-8 border-b border-white/[0.08] bg-[#090C13]/85 backdrop-blur-xl sticky top-0 z-20">
          {/* Left: Breadcrumbs & Page Title */}
          <div className="flex items-center gap-3">
            <div>
              <div className="flex items-center gap-2 text-[11px] font-mono text-white/40 mb-0.5">
                <span className="hover:text-white transition-colors cursor-pointer" onClick={() => navigate('/admin')}>
                  VIBE CONTROL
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

        {/* View Content Area with Smooth Page Transition */}
        <div className="p-6 sm:p-8 flex-1 max-w-[1600px] w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 12, filter: 'blur(4px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -8, filter: 'blur(4px)' }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="w-full flex-1"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
