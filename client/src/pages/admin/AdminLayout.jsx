import React, { useState } from 'react';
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
  Key
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import GlassButton from '../../components/common/GlassButton';

// Grouped navigation structure for intuitive enterprise administration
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
      { path: '/admin/movies', label: 'Movies', icon: Film, accent: '#6366F1' },
      { path: '/admin/anime', label: 'Anime', icon: Tv, accent: '#F43F5E' },
      { path: '/admin/music', label: 'Music', icon: Music, accent: '#A855F7' },
      { path: '/admin/games', label: 'Games', icon: Gamepad2, accent: '#22D3EE' }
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
      { path: '/admin/users', label: 'Users', icon: Users },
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

  // Dedicated in-portal admin login state
  const [adminEmail, setAdminEmail] = useState('admin@vibe.io');
  const [adminPassword, setAdminPassword] = useState('VibeAdmin2026!');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');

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
    <div className="min-h-screen bg-[#07090E] text-white flex">
      {/* LEFT SIDEBAR (Deep Obsidian & Refined Emerald Glass) */}
      <aside
        className={`
          relative flex-shrink-0 z-30 transition-all duration-300
          border-r border-white/[0.08] bg-[#0A0D14]/95 backdrop-blur-2xl
          flex flex-col justify-between
          ${collapsed ? 'w-20' : 'w-72'}
        `}
      >
        <div className="overflow-y-auto max-h-[85vh] pr-1 select-none">
          {/* Header */}
          <div className="h-20 flex items-center justify-between px-5 border-b border-white/[0.08] sticky top-0 bg-[#0A0D14]/95 backdrop-blur-md z-10">
            {!collapsed && (
              <div className="flex items-center gap-2.5">
                <span className="text-2xl font-black tracking-widest text-white">VIBE</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-mono tracking-wider">
                  CONTROL
                </span>
              </div>
            )}
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="p-1.5 rounded-lg text-white/50 hover:text-emerald-400 hover:bg-white/5 mx-auto transition-colors"
              title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
            >
              {collapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
            </button>
          </div>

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

                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      className={`
                        group relative flex items-center gap-3 px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all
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
                    </Link>
                  );
                })}
              </div>
            ))}
          </nav>
        </div>

        {/* Bottom Profile & Public Link */}
        <div className="p-3 border-t border-white/[0.08] space-y-2 bg-[#0A0D14]">
          <Link
            to="/"
            target="_blank"
            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-white/60 hover:text-white hover:bg-white/[0.04] transition-colors"
          >
            <ArrowUpRight className="w-4 h-4 text-emerald-400" />
            {!collapsed && <span>Open Public Site</span>}
          </Link>

          <div className="flex items-center justify-between p-2 rounded-xl bg-white/[0.03] border border-white/[0.06]">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative flex-shrink-0">
                <img
                  src={user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'}
                  alt={user.name}
                  className="w-8 h-8 rounded-full object-cover border border-emerald-400/40"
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
                title="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 min-w-0 flex flex-col min-h-screen overflow-y-auto bg-[#07090E]">
        {/* Top Header */}
        <header className="h-20 flex items-center justify-between px-6 sm:px-8 border-b border-white/[0.08] bg-[#0A0D14]/80 backdrop-blur-xl sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <div>
              <div className="flex items-center gap-2 text-[11px] font-mono text-white/40 mb-0.5">
                <span>VIBE CONTROL</span>
                <span>/</span>
                <span className="text-emerald-400 font-bold">{currentNav?.label || 'Platform'}</span>
              </div>
              <h2 className="text-base sm:text-lg font-black text-white tracking-tight">
                {currentNav?.label || 'Platform Administration'}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-mono font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 shadow-[0_0_15px_rgba(57,255,136,0.1)]">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              SYSTEM ACTIVE
            </span>
          </div>
        </header>

        {/* View Content with Tab Change Animation */}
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
