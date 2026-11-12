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
  BarChart3,
  Settings,
  History,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  ArrowUpRight
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const ADMIN_NAV = [
  { path: '/admin', label: 'Overview', icon: LayoutDashboard, exact: true },
  { path: '/admin/users', label: 'User Management', icon: Users },
  { path: '/admin/content', label: 'Content Manager', icon: Film },
  { path: '/admin/homepage', label: 'Homepage & Banners', icon: Sliders },
  { path: '/admin/categories', label: 'Categories', icon: FolderTree },
  { path: '/admin/analytics', label: 'Platform Analytics', icon: BarChart3 },
  { path: '/admin/activity', label: 'Audit Activity', icon: History },
  { path: '/admin/settings', label: 'System Settings', icon: Settings }
];

const AdminLayout = () => {
  const { user, logout, isAdmin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  if (!user || !isAdmin) {
    return (
      <div className="min-h-screen bg-black flex flex-col items-center justify-center p-6 text-center">
        <ShieldAlert className="w-16 h-16 text-red-500 mb-4" />
        <h2 className="text-2xl font-black text-white mb-2">Access Denied</h2>
        <p className="text-sm text-neutral-400 max-w-md mb-6">
          This portal requires administrator privileges. Please sign in with an authorized administrator account.
        </p>
        <Link
          to="/login"
          className="px-6 py-2.5 rounded-xl bg-[#39FF88] text-black font-bold text-sm shadow-glow-emerald"
        >
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#000000] text-white flex">
      {/* LEFT SIDEBAR (Dark moss-green tones & Neon Emerald) */}
      <aside
        className={`
          relative flex-shrink-0 z-30 transition-all duration-300
          border-r border-[#6D8F63]/30 bg-[#000000]/95 backdrop-blur-2xl
          flex flex-col justify-between
          ${collapsed ? 'w-20' : 'w-64'}
        `}
      >
        <div>
          {/* Admin Header */}
          <div className="h-20 flex items-center justify-between px-5 border-b border-[#6D8F63]/25">
            {!collapsed && (
              <div className="flex items-center gap-2">
                <span className="text-2xl font-black tracking-widest text-white">VIBE</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#39FF88]/20 text-[#39FF88] border border-[#39FF88]/40">
                  ADMIN
                </span>
              </div>
            )}
            <button
              onClick={() => setCollapsed(!collapsed)}
              className="p-1.5 rounded-lg text-[#6D8F63] hover:text-[#39FF88] hover:bg-white/5 mx-auto"
              title={collapsed ? 'Expand' : 'Collapse'}
            >
              {collapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
            </button>
          </div>

          {/* Navigation Items */}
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
                    flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all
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

        {/* Bottom User Profile info & Public Website Link */}
        <div className="p-3 border-t border-[#6D8F63]/25 space-y-2">
          <Link
            to="/"
            target="_blank"
            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-neutral-400 hover:text-white hover:bg-white/5"
          >
            <ArrowUpRight className="w-4 h-4 text-[#39FF88]" />
            {!collapsed && <span>Open Public Website</span>}
          </Link>

          <div className="flex items-center justify-between p-2 rounded-xl bg-white/5 border border-white/5">
            <div className="flex items-center gap-2.5 min-w-0">
              <img
                src={user.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&q=80'}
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
        <header className="h-20 flex items-center justify-between px-6 sm:px-8 border-b border-[#6D8F63]/20 bg-black/50 backdrop-blur-md sticky top-0 z-20">
          <div>
            <h2 className="text-lg font-black text-white">Administration Control Panel</h2>
            <p className="text-xs text-[#6D8F63]">Real-time entertainment infrastructure & metrics</p>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-semibold bg-[#39FF88]/10 text-[#39FF88] border border-[#39FF88]/30">
              <span className="w-2 h-2 rounded-full bg-[#39FF88] animate-pulse" />
              SYSTEM OPERATIONAL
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
