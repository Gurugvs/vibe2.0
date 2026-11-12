import React, { useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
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

// The 12 exact platform controls from Section 14
const ADMIN_NAV = [
  { path: '/admin', label: '1. Overview', icon: LayoutDashboard, exact: true },
  { path: '/admin/users', label: '2. User Management', icon: Users },
  { path: '/admin/movies', label: '3. Movies Management', icon: Film },
  { path: '/admin/anime', label: '4. Anime Management', icon: Tv },
  { path: '/admin/music', label: '5. Music Management', icon: Music },
  { path: '/admin/games', label: '6. Games Management', icon: Gamepad2 },
  { path: '/admin/homepage', label: '7. Homepage Management', icon: Sliders },
  { path: '/admin/categories', label: '8. Categories', icon: FolderTree },
  { path: '/admin/sources', label: '9. Content Sources', icon: Radio },
  { path: '/admin/analytics', label: '10. Analytics', icon: BarChart3 },
  { path: '/admin/roles', label: '11. Roles & Permissions', icon: Shield },
  { path: '/admin/settings', label: '12. Settings', icon: Settings },
  { path: '/admin/activity', label: 'Audit Activity Logs', icon: History }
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

  return (
    <div className="min-h-screen bg-[#000000] text-white flex">
      {/* LEFT SIDEBAR (Jet Black, Muted Moss Green, Neon Emerald) */}
      <aside
        className={`
          relative flex-shrink-0 z-30 transition-all duration-300
          border-r border-[#6D8F63]/30 bg-[#000000]/95 backdrop-blur-2xl
          flex flex-col justify-between
          ${collapsed ? 'w-20' : 'w-72'}
        `}
      >
        <div className="overflow-y-auto max-h-[85vh] pr-1">
          {/* Header */}
          <div className="h-20 flex items-center justify-between px-5 border-b border-[#6D8F63]/25 sticky top-0 bg-black z-10">
            {!collapsed && (
              <div className="flex items-center gap-2">
                <span className="text-2xl font-black tracking-widest text-white">VIBE</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#39FF88]/20 text-[#39FF88] border border-[#39FF88]/40 font-mono">
                  CONTROL
                </span>
              </div>
            )}
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="p-1.5 rounded-lg text-[#6D8F63] hover:text-[#39FF88] hover:bg-white/5 mx-auto"
              title={collapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
            >
              {collapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
            </button>
          </div>

          {/* Navigation Items (All 12 Platform Controls) */}
          <nav className="p-3 space-y-1">
            {ADMIN_NAV.map((item) => {
              const Icon = item.icon;
              const isActive = item.exact
                ? location.pathname === item.path
                : location.pathname.startsWith(item.path);

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`
                    flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all
                    ${isActive
                      ? 'bg-[#39FF88] text-black font-bold shadow-glow-emerald'
                      : 'text-neutral-400 hover:text-white hover:bg-white/5'
                    }
                  `}
                  title={collapsed ? item.label : undefined}
                >
                  <Icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-black' : 'text-[#6D8F63]'}`} />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Profile & Public Link */}
        <div className="p-3 border-t border-[#6D8F63]/25 space-y-2 bg-black">
          <Link
            to="/"
            target="_blank"
            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-neutral-400 hover:text-white hover:bg-white/5"
          >
            <ArrowUpRight className="w-4 h-4 text-[#39FF88]" />
            {!collapsed && <span>Open Public Site</span>}
          </Link>

          <div className="flex items-center justify-between p-2 rounded-xl bg-white/5 border border-white/5">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src={user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'}
                alt={user.name}
                className="w-8 h-8 rounded-full object-cover flex-shrink-0 border border-[#39FF88]"
              />
              {!collapsed && (
                <div className="min-w-0">
                  <p className="text-xs font-bold text-white truncate">{user.name}</p>
                  <p className="text-[10px] text-[#39FF88] uppercase font-mono">{user.role}</p>
                </div>
              )}
            </div>

            {!collapsed && (
              <button
                onClick={logout}
                className="p-1 rounded-lg text-neutral-400 hover:text-red-400 hover:bg-white/10"
                title="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 min-w-0 flex flex-col min-h-screen overflow-y-auto">
        {/* Top Header */}
        <header className="h-20 flex items-center justify-between px-6 sm:px-8 border-b border-[#6D8F63]/20 bg-black/70 backdrop-blur-md sticky top-0 z-20">
          <div>
            <h2 className="text-lg font-black text-white">Platform Administration</h2>
            <p className="text-xs text-[#6D8F63]">Dedicated system control center — Jet Black & Neon Emerald</p>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-semibold bg-[#39FF88]/10 text-[#39FF88] border border-[#39FF88]/30">
              <span className="w-2 h-2 rounded-full bg-[#39FF88] animate-pulse" />
              SYSTEM ACTIVE
            </span>
          </div>
        </header>

        {/* View Content */}
        <div className="p-6 sm:p-8 flex-1">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default AdminLayout;
