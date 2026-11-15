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
      { path: '/admin', label: 'Overview', icon: LayoutDashboard, exact: true, shortcut: 'Alt+1', keyChar: '1' },
      { path: '/admin/analytics', label: 'Analytics', icon: BarChart3, shortcut: 'Alt+2', keyChar: '2' },
      { path: '/admin/activity', label: 'Activity Logs', icon: History, shortcut: 'Alt+3', keyChar: '3' }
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
      { path: '/admin/homepage', label: 'Homepage Layout', icon: Sliders, shortcut: 'Alt+8', keyChar: '8' },
      { path: '/admin/categories', label: 'Categories', icon: FolderTree, shortcut: 'Alt+9', keyChar: '9' },
      { path: '/admin/sources', label: 'Content Sources', icon: Radio, shortcut: 'Alt+0', keyChar: '0' }
    ]
  },
  {
    group: 'ACCESS & SYSTEM',
    items: [
      { path: '/admin/users', label: 'Users', icon: Users, countKey: 'totalUsers', shortcut: 'Alt+U', keyChar: 'u' },
      { path: '/admin/roles', label: 'Roles & Permissions', icon: Shield, shortcut: 'Alt+R', keyChar: 'r' },
      { path: '/admin/settings', label: 'Settings', icon: Settings, shortcut: 'Alt+S', keyChar: 's' }
    ]
  }
];

const AdminLayout = () => {
  const { user, login, logout, isAdmin, loading } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [liveSiteMenuOpen, setLiveSiteMenuOpen] = useState(false);
  const [createMenuOpen, setCreateMenuOpen] = useState(false);
  const [catalogStats, setCatalogStats] = useState({});
  const [hoveredNavPath, setHoveredNavPath] = useState(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0, active: false });

  const liveSiteRef = useRef(null);
  const createMenuRef = useRef(null);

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

  // Global Keyboard Shortcuts (Alt+1..Alt+0, Alt+U, Alt+R, Alt+S, Alt+H, Ctrl+B, Ctrl+K)
  useEffect(() => {
    if (!shortcutsConfig.enableShortcuts) return;

    const handleKeyDown = (e) => {
      const targetTag = e.target.tagName ? e.target.tagName.toLowerCase() : '';
      const isInput = targetTag === 'input' || targetTag === 'textarea' || targetTag === 'select' || e.target.isContentEditable;

      // 1. Sidebar Toggle: Ctrl+B or Cmd+B
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        setCollapsed((prev) => !prev);
        return;
      }

      // 2. Command Palette: Ctrl+K or Cmd+K
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
        return;
      }

      // 3. Alt+H: Switch to public live site
      if (e.altKey && e.key.toLowerCase() === 'h') {
        e.preventDefault();
        navigate('/');
        return;
      }

      // If user is focused on an input field, do not trigger navigation shortcuts
      if (isInput) return;

      // 4. Alt + Key navigation shortcuts
      if (e.altKey) {
        const item = ADMIN_NAV_GROUPS.flatMap(g => g.items).find(i => i.keyChar === e.key.toLowerCase());
        if (item) {
          e.preventDefault();
          navigate(item.path);
          return;
        }
      }

      // 5. Quick bracket toggle when not typing
      if (e.key === '[' || e.key === '\\') {
        e.preventDefault();
        setCollapsed((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigate]);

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

  // Compute current page label for breadcrumb and active accent color (unconditional)
  const currentNav = ADMIN_NAV_GROUPS.flatMap(g => g.items).find(item =>
    item.exact ? location.pathname === item.path : location.pathname.startsWith(item.path)
  ) || ADMIN_NAV_GROUPS[0].items[0];

  const activeColor = currentNav.accent || '#10B981';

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
    <div className="min-h-screen bg-[#06080D] text-white flex">
      {/* 1. UNIVERSAL COMMAND PALETTE MODAL (CTRL+K) */}
      <AdminCommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
      />

      {/* 2. LEFT DYNAMIC ISLAND TASK BAR DOCK */}
      <div className="relative flex-shrink-0 z-30 p-2 sm:p-3 flex flex-col select-none">
        {/* Ambient Glowing Halo Behind the Island Dock */}
        <motion.div
          animate={{
            opacity: 0.28,
            scale: 1.02
          }}
          transition={{ duration: 0.6 }}
          className="absolute inset-2 sm:inset-3 rounded-3xl blur-2xl pointer-events-none transition-colors duration-500"
          style={{ backgroundColor: activeColor }}
        />

        {/* Floating Liquid Glass Dynamic Island Capsule */}
        <motion.aside
          layout
          transition={{
            layout: { type: 'spring', stiffness: 320, damping: 28, mass: 0.8 }
          }}
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            setMousePos({ x: e.clientX - rect.left, y: e.clientY - rect.top, active: true });
          }}
          onMouseLeave={() => {
            setMousePos((prev) => ({ ...prev, active: false }));
            setHoveredNavPath(null);
          }}
          className={`
            relative flex flex-col justify-between
            h-[calc(100vh-1rem)] sm:h-[calc(100vh-1.5rem)]
            bg-[#050811]/90 backdrop-blur-3xl
            border border-white/15 rounded-3xl
            shadow-[0_20px_50px_rgba(0,0,0,0.85),0_0_30px_rgba(16,185,129,0.08)]
            overflow-visible transition-all duration-300
            ${collapsed ? 'w-[74px]' : 'w-72'}
          `}
        >
          {/* Top Specular Liquid Glass Highlight Ridge */}
          <div className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-white/40 to-transparent pointer-events-none rounded-t-3xl z-10" />

          {/* Bottom Specular Liquid Glass Highlight Ridge */}
          <div className="absolute inset-x-0 bottom-0 h-[1px] bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none rounded-b-3xl z-10" />

          {/* Real-Time Mouse Spotlight Glowing Animation */}
          <div
            className="pointer-events-none absolute inset-0 rounded-3xl transition-opacity duration-300 z-0 overflow-hidden"
            style={{ opacity: mousePos.active ? 1 : 0 }}
          >
            <div
              className="w-full h-full transition-transform duration-75 ease-out"
              style={{
                background: `radial-gradient(150px circle at ${mousePos.x}px ${mousePos.y}px, ${activeColor}35, transparent 75%)`
              }}
            />
          </div>

          {/* Animated Specular Glass Sheen Sweep */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl z-0">
            <div className="w-full h-full bg-gradient-to-r from-transparent via-white/[0.06] to-transparent animate-glass-sheen" />
          </div>

          {/* Living Liquid Glass Background Layer */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl -z-10">
            <div
              className="absolute -top-12 -right-10 w-44 h-44 rounded-full blur-3xl opacity-25 transition-colors duration-700 animate-liquid-blob-1"
              style={{ backgroundColor: activeColor }}
            />
            <div className="absolute -bottom-14 -left-10 w-48 h-48 rounded-full bg-emerald-500/20 blur-3xl pointer-events-none animate-liquid-blob-2" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 rounded-full bg-cyan-500/10 blur-2xl pointer-events-none animate-liquid-blob-3" />
          </div>

          {/* Scrollable Upper Section */}
          <div className="flex-1 overflow-y-auto overflow-x-hidden no-scrollbar select-none flex flex-col min-h-0 relative z-10">
            {/* Dynamic Island Header */}
            <div className={`
              h-20 flex items-center border-b border-white/[0.08] sticky top-0 bg-[#050811]/75 backdrop-blur-xl z-20 px-3
              ${collapsed ? 'justify-center' : 'justify-between px-4'}
            `}>
              {!collapsed ? (
                <>
                  <Link to="/admin" className="flex items-center gap-2.5 group">
                    <span className="text-2xl font-black tracking-widest text-white group-hover:text-emerald-400 transition-colors">
                      VIBE
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-mono tracking-wider shadow-[0_0_12px_rgba(57,255,136,0.15)]">
                      CONTROL
                    </span>
                  </Link>

                  <motion.button
                    whileHover={{ scale: 1.15, rotate: -4 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={() => setCollapsed(true)}
                    className="p-2 rounded-xl text-white/50 hover:text-emerald-400 hover:bg-white/10 transition-colors"
                    title="Collapse Sidebar (Ctrl+B)"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </motion.button>
                </>
              ) : (
                <div className="relative">
                  <motion.button
                    whileHover={{ scale: 1.12, rotate: [0, -3, 3, 0] }}
                    whileTap={{ scale: 0.92 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 20 }}
                    onClick={() => setCollapsed(false)}
                    onMouseEnter={() => setHoveredNavPath('brand-v')}
                    onMouseLeave={() => setHoveredNavPath(null)}
                    className="relative group flex flex-col items-center justify-center w-11 h-11 rounded-2xl bg-white/[0.06] hover:bg-emerald-500/15 border border-white/15 hover:border-emerald-500/40 transition-all cursor-pointer shadow-[0_4px_16px_rgba(0,0,0,0.5)]"
                    title="Click to Expand Sidebar (Ctrl+B)"
                  >
                    <span className="text-lg font-black tracking-wider text-white group-hover:text-emerald-400 transition-colors">V</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#39FF88] mt-0.5" />
                    <ChevronRight className="w-3 h-3 text-emerald-400 absolute -right-1 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 group-hover:translate-x-0.5 transition-all" />
                  </motion.button>

                  <AnimatePresence>
                    {hoveredNavPath === 'brand-v' && (
                      <motion.div
                        initial={{ opacity: 0, x: -8, scale: 0.92 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={{ opacity: 0, x: -8, scale: 0.92 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 26 }}
                        className="
                          absolute left-full ml-3.5 top-1/2 -translate-y-1/2 z-50
                          px-3 py-1.5 rounded-2xl
                          bg-[#050811]/95 backdrop-blur-3xl
                          border border-white/20
                          shadow-[0_12px_35px_rgba(0,0,0,0.95)]
                          flex items-center gap-2 whitespace-nowrap pointer-events-none text-xs font-bold text-white
                        "
                      >
                        <span className="text-emerald-400">Expand</span>
                        <kbd className="px-1.5 py-0.5 text-[9px] font-mono text-emerald-300 bg-white/10 border border-white/15 rounded-md">
                          Ctrl+B
                        </kbd>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}
            </div>

            {/* Grouped Dynamic Island Navigation */}
            <nav className={`py-4 space-y-4 ${collapsed ? 'px-2' : 'px-3'}`}>
              {ADMIN_NAV_GROUPS.map((group, groupIdx) => (
                <div key={group.group} className="space-y-1">
                  {!collapsed ? (
                    <p className="px-3 text-[10px] font-bold tracking-widest text-white/35 uppercase font-mono mb-2">
                      {group.group}
                    </p>
                  ) : groupIdx > 0 ? (
                    <div className="w-7 h-px bg-white/10 mx-auto my-2" />
                  ) : null}

                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = item.exact
                      ? location.pathname === item.path
                      : location.pathname.startsWith(item.path);

                    const count = item.countKey ? catalogStats[item.countKey] : null;
                    const itemAccent = item.accent || '#10B981';

                    return (
                      <div
                        key={item.path}
                        className="relative"
                        onMouseEnter={() => setHoveredNavPath(item.path)}
                        onMouseLeave={() => setHoveredNavPath(null)}
                      >
                        <Link
                          to={item.path}
                          className={`
                            relative flex items-center select-none group transition-all duration-200
                            ${
                              collapsed
                                ? 'w-11 h-11 mx-auto justify-center rounded-2xl'
                                : 'justify-between px-3.5 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold'
                            }
                            ${
                              isActive
                                ? 'text-white font-bold'
                                : 'text-white/60 hover:text-white'
                            }
                          `}
                        >
                          {/* Gliding Active Capsule with Spring Physics */}
                          {isActive && (
                            <motion.div
                              layoutId="adminDynamicIslandActivePill"
                              transition={{
                                type: 'spring',
                                stiffness: 350,
                                damping: 28,
                                mass: 0.8
                              }}
                              className="absolute inset-0 rounded-2xl shadow-md"
                              style={{
                                backgroundColor: `${itemAccent}25`,
                                border: `1px solid ${itemAccent}60`,
                                boxShadow: `0 0 16px ${itemAccent}60, inset 0 1px 1px rgba(255, 255, 255, 0.4)`
                              }}
                            />
                          )}

                          {/* Gliding Inactive Hover Capsule */}
                          {hoveredNavPath === item.path && !isActive && (
                            <motion.div
                              layoutId="adminDynamicIslandHoverPill"
                              transition={{
                                type: 'spring',
                                stiffness: 350,
                                damping: 28,
                                mass: 0.8
                              }}
                              className="absolute inset-0 rounded-2xl bg-white/10"
                            />
                          )}

                          {/* Left Neon Accent Bar in Collapsed Mode */}
                          {collapsed && isActive && (
                            <span
                              className="absolute left-1 top-1/2 -translate-y-1/2 w-1 h-4 rounded-full shadow-[0_0_8px_currentColor]"
                              style={{ backgroundColor: itemAccent, color: itemAccent }}
                            />
                          )}

                          {/* Icon with Micro-Spring Scale & Interactive Hover Wobble */}
                          <motion.div
                            whileHover={{ scale: 1.22, rotate: [0, -4, 4, 0] }}
                            whileTap={{ scale: 0.9 }}
                            transition={{ type: 'spring', stiffness: 450, damping: 18 }}
                            className="relative z-10 flex items-center justify-center flex-shrink-0"
                          >
                            <Icon
                              className="w-4 h-4 transition-colors"
                              style={{
                                color: isActive
                                  ? itemAccent
                                  : hoveredNavPath === item.path
                                  ? '#FFFFFF'
                                  : 'rgba(255, 255, 255, 0.6)'
                              }}
                            />
                          </motion.div>

                          {/* Text Label (Expanded Only) */}
                          {!collapsed && (
                            <span
                              className="relative z-10 truncate ml-3 flex-1"
                              style={{ color: isActive ? '#FFFFFF' : undefined }}
                            >
                              {item.label}
                            </span>
                          )}

                          {/* Shortcut Key Tag (Expanded Only) — controlled via Settings */}
                          {!collapsed && item.shortcut && (shortcutsConfig.showSidebarShortcutBadges || (shortcutsConfig.enableHoverShortcuts && hoveredNavPath === item.path)) && (
                            <kbd className="relative z-10 px-1.5 py-0.5 text-[9px] font-mono font-bold text-emerald-400 bg-emerald-500/15 border border-emerald-500/30 rounded-md transition-all ml-1 shadow-sm">
                              {item.shortcut}
                            </kbd>
                          )}

                          {/* Live Counter Badge (Expanded Only) */}
                          {!collapsed && count !== null && count !== undefined && (
                            <span
                              className={`
                                relative z-10 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold transition-all ml-1.5
                                ${
                                  isActive
                                    ? 'bg-white/20 text-white shadow-sm'
                                    : 'bg-white/[0.06] text-white/50 border border-white/[0.06] group-hover:text-white group-hover:bg-white/10 group-hover:border-white/15'
                                }
                              `}
                            >
                              {count}
                            </span>
                          )}
                        </Link>

                        {/* DYNAMIC ISLAND FLYOUT TOOLTIP (Collapsed Mode Only) */}
                        <AnimatePresence>
                          {collapsed && hoveredNavPath === item.path && (
                            <motion.div
                              initial={{ opacity: 0, x: -10, scale: 0.9 }}
                              animate={{ opacity: 1, x: 0, scale: 1 }}
                              exit={{ opacity: 0, x: -10, scale: 0.9 }}
                              transition={{ type: 'spring', stiffness: 450, damping: 24 }}
                              className="
                                absolute left-full ml-3.5 top-1/2 -translate-y-1/2 z-50
                                px-3.5 py-2 rounded-2xl
                                bg-[#050811]/95 backdrop-blur-3xl
                                border border-white/20
                                shadow-[0_12px_35px_rgba(0,0,0,0.95)]
                                flex items-center gap-2.5 whitespace-nowrap pointer-events-none
                              "
                            >
                              {/* Specular ridge */}
                              <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-white/40 to-transparent pointer-events-none rounded-t-2xl" />
                              <span
                                className="w-2 h-2 rounded-full shadow-sm"
                                style={{ backgroundColor: itemAccent }}
                              />
                              <span className="text-xs font-bold text-white tracking-wide">{item.label}</span>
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
                              {/* Keyboard Shortcut Badge */}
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
              ))}
            </nav>
          </div>

          {/* Dynamic Island Bottom Controls: Live Site & Profile */}
          <div className={`p-2.5 border-t border-white/[0.08] space-y-2 bg-[#050811]/75 backdrop-blur-xl rounded-b-3xl relative z-20 ${collapsed ? 'flex flex-col items-center' : ''}`}>
            {/* Return to Public Site */}
            <div className="relative w-full">
              <Link
                to="/"
                onMouseEnter={() => setHoveredNavPath('live-site-btn')}
                onMouseLeave={() => setHoveredNavPath(null)}
                className={`
                  flex items-center text-xs font-semibold bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/25 transition-all group shadow-sm
                  ${collapsed ? 'w-11 h-11 mx-auto justify-center rounded-2xl p-0' : 'justify-between px-3.5 py-2 rounded-2xl w-full'}
                `}
                title="Go to Live Public Homepage"
              >
                <div className="flex items-center gap-2.5">
                  <Globe className="w-4 h-4 text-emerald-400 group-hover:rotate-45 transition-transform" />
                  {!collapsed && <span>Switch to Live Site</span>}
                </div>
                {!collapsed && <ArrowUpRight className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100" />}
              </Link>

              {/* Flyout for Live Site in Collapsed mode */}
              <AnimatePresence>
                {collapsed && hoveredNavPath === 'live-site-btn' && (
                  <motion.div
                    initial={{ opacity: 0, x: -10, scale: 0.9 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    exit={{ opacity: 0, x: -10, scale: 0.9 }}
                    transition={{ type: 'spring', stiffness: 450, damping: 24 }}
                    className="
                      absolute left-full ml-3.5 top-1/2 -translate-y-1/2 z-50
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

            {/* User Profile Card */}
            <div className={`
              flex items-center rounded-2xl bg-white/[0.03] border border-white/[0.06] relative
              ${collapsed ? 'w-11 h-11 justify-center p-0' : 'justify-between p-2 w-full'}
            `}>
              <div
                className="flex items-center gap-2.5 min-w-0"
                onMouseEnter={() => setHoveredNavPath('profile-btn')}
                onMouseLeave={() => setHoveredNavPath(null)}
              >
                <div className="relative flex-shrink-0 cursor-pointer">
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

                {/* Flyout for Profile in Collapsed mode */}
                <AnimatePresence>
                  {collapsed && hoveredNavPath === 'profile-btn' && (
                    <motion.div
                      initial={{ opacity: 0, x: -8, scale: 0.92 }}
                      animate={{ opacity: 1, x: 0, scale: 1 }}
                      exit={{ opacity: 0, x: -8, scale: 0.92 }}
                      transition={{ type: 'spring', stiffness: 420, damping: 26 }}
                      className="
                        absolute left-full ml-3.5 top-1/2 -translate-y-1/2 z-50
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
              </div>

              {!collapsed && (
                <button
                  onClick={logout}
                  className="p-1.5 rounded-xl text-white/40 hover:text-rose-400 hover:bg-white/10 transition-colors"
                  title="Sign Out of Admin Control"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </motion.aside>
      </div>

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
    </div>
  );
};

export default AdminLayout;
