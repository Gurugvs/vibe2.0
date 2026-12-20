import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users,
  Film,
  Tv,
  Music,
  Gamepad2,
  TrendingUp,
  Activity,
  Server,
  Clock,
  ShieldCheck,
  CheckCircle2,
  Plus,
  RefreshCw,
  ExternalLink,
  Sparkles,
  ArrowRight,
  Database,
  Cpu,
  Star,
  Eye,
  Play,
  Globe,
  Power,
  UserCheck,
  UserX,
  AlertTriangle,
  Sliders,
  Edit
} from 'lucide-react';
import API from '../../services/api';
import { useAuth } from '../../context/AuthContext';

const AdminOverview = () => {
  const { user } = useAuth();
  const canManageSettings = user?.role === 'admin' || user?.role === 'super_admin';
  const [dashboardData, setDashboardData] = useState(null);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [updatingSetting, setUpdatingSetting] = useState(false);
  const [toastMsg, setToastMsg] = useState(null);
  const navigate = useNavigate();

  const showToast = (text, type = 'error') => {
    setToastMsg({ text, type });
    setTimeout(() => setToastMsg(null), 3500);
  };

  const fetchOverview = async (isManual = false) => {
    try {
      if (isManual) setRefreshing(true);
      else setLoading(true);

      const [dashRes, settingsRes] = await Promise.all([
        API.get('/admin/dashboard'),
        API.get('/admin/settings').catch(() => ({ data: { data: {} } }))
      ]);

      if (dashRes.data?.success) {
        setDashboardData(dashRes.data.data);
      }
      if (settingsRes.data?.success) {
        setSettings(settingsRes.data.data);
      }
    } catch (err) {
      console.error('[Admin Dashboard Error]', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  // Quick live site controls
  const handleToggleMaintenance = async () => {
    if (!canManageSettings) {
      showToast('Only Admin or Super Admin can change Maintenance Mode.');
      return;
    }
    if (updatingSetting) return;
    try {
      setUpdatingSetting(true);
      const nextVal = !settings?.maintenanceMode;
      setSettings((prev) => ({ ...prev, maintenanceMode: nextVal }));
      await API.put('/admin/settings', { maintenanceMode: nextVal });
      showToast(`Maintenance Mode ${nextVal ? 'enabled' : 'disabled'}.`, 'success');
    } catch (err) {
      console.error('[Maintenance Mode Toggle Failed]', err);
      showToast(err.response?.data?.message || 'Failed to update Maintenance Mode.');
      fetchOverview();
    } finally {
      setUpdatingSetting(false);
    }
  };

  const handleToggleRegistration = async () => {
    if (!canManageSettings) {
      showToast('Only Admin or Super Admin can change Registration status.');
      return;
    }
    if (updatingSetting) return;
    try {
      setUpdatingSetting(true);
      const nextVal = !settings?.allowRegistration;
      setSettings((prev) => ({ ...prev, allowRegistration: nextVal }));
      await API.put('/admin/settings', { allowRegistration: nextVal });
      showToast(`User Registration ${nextVal ? 'opened' : 'locked'}.`, 'success');
    } catch (err) {
      console.error('[Registration Toggle Failed]', err);
      showToast(err.response?.data?.message || 'Failed to update Registration status.');
      fetchOverview();
    } finally {
      setUpdatingSetting(false);
    }
  };

  // Format seconds into human readable duration
  const formatUptime = (totalSeconds) => {
    if (!totalSeconds) return '0m';
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    if (hours > 0) return `${hours}h ${minutes}m ${seconds}s`;
    if (minutes > 0) return `${minutes}m ${seconds}s`;
    return `${seconds}s`;
  };

  // Format relative time
  const formatTimeAgo = (dateStr) => {
    if (!dateStr) return '';
    const diff = Math.floor((new Date() - new Date(dateStr)) / 1000);
    if (diff < 60) return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-32 rounded-2xl bg-white/[0.04] border border-white/[0.06]" />
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {Array(5).fill(0).map((_, i) => (
            <div key={i} className="h-32 rounded-2xl bg-white/[0.04] border border-white/[0.06]" />
          ))}
        </div>
        <div className="h-28 rounded-2xl bg-white/[0.04] border border-white/[0.06]" />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-80 rounded-2xl bg-white/[0.04] border border-white/[0.06]" />
          <div className="h-80 rounded-2xl bg-white/[0.04] border border-white/[0.06]" />
        </div>
      </div>
    );
  }

  const stats = dashboardData?.stats || {};
  const systemHealth = dashboardData?.systemHealth || {};
  const recentActivities = dashboardData?.recentActivities || [];
  const topMovies = dashboardData?.topMovies || [];
  const topGames = dashboardData?.topGames || [];
  const recentUsers = dashboardData?.recentUsers || [];

  const totalContent =
    (stats.totalMovies || 0) +
    (stats.totalAnime || 0) +
    (stats.totalMusic || 0) +
    (stats.totalGames || 0);

  // Compute catalog percentage for the distribution bar
  const moviesPct = totalContent ? Math.round(((stats.totalMovies || 0) / totalContent) * 100) : 25;
  const animePct = totalContent ? Math.round(((stats.totalAnime || 0) / totalContent) * 100) : 25;
  const musicPct = totalContent ? Math.round(((stats.totalMusic || 0) / totalContent) * 100) : 25;
  const gamesPct = totalContent ? 100 - (moviesPct + animePct + musicPct) : 25;

  return (
    <div className="space-y-7">
      {toastMsg && (
        <div
          className={`fixed top-5 right-5 z-50 px-4 py-2.5 rounded-xl text-xs font-bold shadow-2xl border backdrop-blur-xl ${
            toastMsg.type === 'error'
              ? 'bg-red-950/90 border-red-500/40 text-red-200'
              : 'bg-black/90 border-[#39FF88]/40 text-[#39FF88]'
          }`}
        >
          {toastMsg.text}
        </div>
      )}
      {/* 0. PLATFORM MISSION CONTROL HERO & LIVE SITE QUICK CONTROL SWITCHES */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-emerald-500/15 via-[#090C13] to-indigo-500/15 border border-emerald-500/25 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          {/* Status & Title */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400" />
              </span>
              <span className="text-[11px] font-bold tracking-widest text-emerald-400 uppercase font-mono">
                {settings?.maintenanceMode ? 'Maintenance Mode Active' : 'All Systems Operational'}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Platform Mission Control
            </h1>

            <p className="text-xs sm:text-sm text-white/60 max-w-xl">
              Real-time telemetry, direct live site controls, catalog management, and audit stream across VIBE.
            </p>
          </div>

          {/* Direct Live Site Controls & Switches Toolbar */}
          <div className="flex flex-wrap items-center gap-3 bg-black/40 p-3 rounded-2xl border border-white/10 backdrop-blur-xl">
            {/* Maintenance Mode Instant Toggle */}
            <button
              onClick={handleToggleMaintenance}
              disabled={updatingSetting || !canManageSettings}
              className={`
                flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold border transition-all
                ${!canManageSettings ? 'opacity-50 cursor-not-allowed' : ''}
                ${
                  settings?.maintenanceMode
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 shadow-[0_0_15px_rgba(245,158,11,0.2)]'
                    : 'bg-white/[0.04] text-white/70 hover:text-white border-white/[0.08]'
                }
              `}
              title={canManageSettings ? 'Toggle Live Site Maintenance Mode' : 'Requires Admin or Super Admin role'}
            >
              <Power className={`w-3.5 h-3.5 ${settings?.maintenanceMode ? 'text-amber-400 animate-pulse' : 'text-emerald-400'}`} />
              <div className="text-left">
                <span className="block text-[10px] text-white/60 font-mono leading-none">MAINTENANCE</span>
                <span className="text-xs font-bold leading-tight">
                  {settings?.maintenanceMode ? 'GATE ON' : 'LIVE (OFF)'}
                </span>
              </div>
            </button>

            {/* Allow Registration Toggle */}
            <button
              onClick={handleToggleRegistration}
              disabled={updatingSetting || !canManageSettings}
              className={`
                flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-semibold border transition-all
                ${!canManageSettings ? 'opacity-50 cursor-not-allowed' : ''}
                ${
                  settings?.allowRegistration !== false
                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                    : 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                }
              `}
              title={canManageSettings ? 'Toggle New User Registrations' : 'Requires Admin or Super Admin role'}
            >
              {settings?.allowRegistration !== false ? (
                <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <UserX className="w-3.5 h-3.5 text-rose-400" />
              )}
              <div className="text-left">
                <span className="block text-[10px] text-white/60 font-mono leading-none">REGISTRATION</span>
                <span className="text-xs font-bold leading-tight">
                  {settings?.allowRegistration !== false ? 'OPEN' : 'LOCKED'}
                </span>
              </div>
            </button>

            {/* Sync Telemetry */}
            <button
              onClick={() => fetchOverview(true)}
              disabled={refreshing}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-xs font-semibold text-white/80 hover:text-white border border-white/[0.08] transition-all"
              title="Refresh Dashboard Data"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-emerald-400' : ''}`} />
              <span>{refreshing ? 'Syncing...' : 'Sync'}</span>
            </button>

            {/* Preview Public Site */}
            <Link
              to="/"
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-xs font-bold border border-emerald-500/40 transition-all shadow-[0_0_15px_rgba(57,255,136,0.15)] group"
            >
              <Globe className="w-3.5 h-3.5 text-emerald-400 group-hover:rotate-45 transition-transform" />
              <span>View Site</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 1. TOP METRICS CARDS WITH DIRECT 1-CLICK ACTION BUTTONS */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 sm:gap-4">
        {[
          {
            label: 'Registered Users',
            value: stats.totalUsers || 0,
            icon: Users,
            color: '#39FF88',
            link: '/admin/users',
            tag: 'Members',
            actionText: 'Manage Users',
            actionLink: '/admin/users',
            bgGlow: 'rgba(57, 255, 136, 0.08)'
          },
          {
            label: 'Movie Records',
            value: stats.totalMovies || 0,
            icon: Film,
            color: '#6366F1',
            link: '/admin/movies',
            tag: 'Cinematic',
            actionText: '+ Add Movie',
            actionLink: '/admin/movies?create=true',
            bgGlow: 'rgba(99, 102, 241, 0.08)'
          },
          {
            label: 'Anime Records',
            value: stats.totalAnime || 0,
            icon: Tv,
            color: '#F43F5E',
            link: '/admin/anime',
            tag: 'Series & Eps',
            actionText: '+ Add Anime',
            actionLink: '/admin/anime?create=true',
            bgGlow: 'rgba(244, 63, 94, 0.08)'
          },
          {
            label: 'Music Catalog',
            value: stats.totalMusic || 0,
            icon: Music,
            color: '#A855F7',
            link: '/admin/music',
            tag: 'Audio Tracks',
            actionText: '+ Add Song',
            actionLink: '/admin/music?create=true',
            bgGlow: 'rgba(168, 85, 247, 0.08)'
          },
          {
            label: 'Game Records',
            value: stats.totalGames || 0,
            icon: Gamepad2,
            color: '#22D3EE',
            link: '/admin/games',
            tag: 'Playable',
            actionText: '+ Add Game',
            actionLink: '/admin/games?create=true',
            bgGlow: 'rgba(34, 211, 238, 0.08)'
          }
        ].map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div
              key={i}
              className="group p-5 rounded-2xl bg-[#090C13] border border-white/[0.08] hover:border-white/[0.2] transition-all duration-300 relative overflow-hidden shadow-lg hover:-translate-y-1 hover:shadow-2xl flex flex-col justify-between"
              style={{
                boxShadow: `0 10px 30px -10px rgba(0,0,0,0.8), 0 0 20px -5px ${stat.bgGlow}`
              }}
            >
              {/* Background Glow */}
              <div
                className="absolute top-0 right-0 w-24 h-24 rounded-full blur-2xl opacity-40 pointer-events-none transition-opacity duration-300 group-hover:opacity-70"
                style={{ backgroundColor: stat.color }}
              />

              <div>
                {/* Header Row */}
                <div className="flex items-center justify-between mb-3 relative z-10">
                  <span className="text-[11px] font-semibold text-white/50 uppercase tracking-wider font-mono">
                    {stat.label}
                  </span>
                  <div
                    className="p-2 rounded-xl transition-all duration-300 group-hover:scale-110"
                    style={{
                      backgroundColor: `${stat.color}18`,
                      color: stat.color,
                      border: `1px solid ${stat.color}35`
                    }}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                </div>

                {/* Stat Number */}
                <div className="relative z-10 flex items-baseline justify-between mb-3">
                  <Link
                    to={stat.link}
                    className="text-2xl sm:text-3xl font-black text-white font-mono tracking-tight hover:opacity-80 transition-opacity"
                  >
                    {stat.value}
                  </Link>
                  <span
                    className="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider font-mono"
                    style={{
                      backgroundColor: `${stat.color}15`,
                      color: stat.color
                    }}
                  >
                    {stat.tag}
                  </span>
                </div>
              </div>

              {/* Direct Quick Action Button */}
              <Link
                to={stat.actionLink}
                className="relative z-10 mt-2 w-full py-1.5 px-3 rounded-xl text-center text-xs font-bold transition-all border flex items-center justify-center gap-1.5"
                style={{
                  backgroundColor: `${stat.color}15`,
                  color: stat.color,
                  borderColor: `${stat.color}35`
                }}
              >
                <span>{stat.actionText}</span>
                <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>
          );
        })}
      </div>

      {/* 2. REAL-TIME SERVER TELEMETRY & CATALOG DISTRIBUTION */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Telemetry HUD (2 cols) */}
        <div className="lg:col-span-2 p-5 rounded-2xl bg-[#090C13] border border-white/[0.08] space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
            <div className="flex items-center gap-2">
              <Server className="w-4 h-4 text-emerald-400" />
              <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                Live Server Telemetry HUD
              </h3>
            </div>
            <span className="text-[11px] text-emerald-400 flex items-center gap-1.5 font-mono">
              <CheckCircle2 className="w-3.5 h-3.5" /> 100% Uptime
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
            <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/[0.05]">
              <span className="text-white/60 block text-[10px] uppercase mb-1">Database Cluster</span>
              <span className="text-emerald-400 font-bold text-xs flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                {systemHealth.database || 'MongoDB Online'}
              </span>
              <span className="text-[10px] text-white/60 mt-1 block">Atlas Primary</span>
            </div>

            <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/[0.05]">
              <span className="text-white/60 block text-[10px] uppercase mb-1">System Uptime</span>
              <span className="text-white font-bold text-xs">
                {formatUptime(systemHealth.uptimeSeconds)}
              </span>
              <span className="text-[10px] text-emerald-400 mt-1 block">Active Process</span>
            </div>

            <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/[0.05]">
              <span className="text-white/60 block text-[10px] uppercase mb-1">Engine Runtime</span>
              <span className="text-white font-bold text-xs">Node.js {systemHealth.nodeVersion}</span>
              <span className="text-[10px] text-white/60 mt-1 block">Production V8</span>
            </div>

            <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/[0.05]">
              <div className="flex items-center justify-between text-[10px] uppercase text-white/60 mb-1">
                <span>RSS Memory</span>
                <span className="text-emerald-400 font-bold">{systemHealth.memoryUsageMb || 0} MB</span>
              </div>
              <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden mt-1.5">
                <div
                  className="h-full bg-gradient-to-r from-emerald-400 to-cyan-400 rounded-full"
                  style={{
                    width: `${Math.min(100, Math.round(((systemHealth.memoryUsageMb || 70) / 256) * 100))}%`
                  }}
                />
              </div>
              <span className="text-[10px] text-white/60 mt-1 block">Optimal Footprint</span>
            </div>
          </div>
        </div>

        {/* Content Catalog Breakdown Bar (1 col) */}
        <div className="p-5 rounded-2xl bg-[#090C13] border border-white/[0.08] flex flex-col justify-between space-y-3">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                Catalog Distribution
              </h3>
              <span className="text-[11px] font-mono font-bold text-white/60">
                {totalContent} Items Total
              </span>
            </div>

            {/* Segmented Ratio Bar */}
            <div className="w-full h-3 bg-white/[0.05] rounded-full overflow-hidden flex my-4 border border-white/[0.05]">
              <div style={{ width: `${moviesPct}%` }} className="h-full bg-[#6366F1] transition-all" title={`Movies: ${moviesPct}%`} />
              <div style={{ width: `${animePct}%` }} className="h-full bg-[#F43F5E] transition-all" title={`Anime: ${animePct}%`} />
              <div style={{ width: `${musicPct}%` }} className="h-full bg-[#A855F7] transition-all" title={`Music: ${musicPct}%`} />
              <div style={{ width: `${gamesPct}%` }} className="h-full bg-[#22D3EE] transition-all" title={`Games: ${gamesPct}%`} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
            <Link to="/admin/movies" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
              <span className="w-2.5 h-2.5 rounded-full bg-[#6366F1]" />
              <span className="text-white/60">Movies:</span>
              <span className="font-bold text-white ml-auto">{stats.totalMovies || 0}</span>
            </Link>
            <Link to="/admin/anime" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
              <span className="w-2.5 h-2.5 rounded-full bg-[#F43F5E]" />
              <span className="text-white/60">Anime:</span>
              <span className="font-bold text-white ml-auto">{stats.totalAnime || 0}</span>
            </Link>
            <Link to="/admin/music" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
              <span className="w-2.5 h-2.5 rounded-full bg-[#A855F7]" />
              <span className="text-white/60">Music:</span>
              <span className="font-bold text-white ml-auto">{stats.totalMusic || 0}</span>
            </Link>
            <Link to="/admin/games" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
              <span className="w-2.5 h-2.5 rounded-full bg-[#22D3EE]" />
              <span className="text-white/60">Games:</span>
              <span className="font-bold text-white ml-auto">{stats.totalGames || 0}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 3. QUICK ACTION COMMAND CENTER */}
      <div className="p-4 rounded-2xl bg-[#090C13] border border-white/[0.08]">
        <div className="flex items-center justify-between mb-3 px-1">
          <span className="text-[11px] font-bold text-white/50 uppercase tracking-wider font-mono">
            Quick Operations
          </span>
          <span className="text-[10px] text-white/60 font-mono">Direct Shortcuts</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          <Link
            to="/admin/movies?create=true"
            className="flex items-center gap-2.5 p-3 rounded-xl bg-white/[0.03] hover:bg-[#6366F1]/15 text-white/80 hover:text-white border border-white/[0.06] hover:border-[#6366F1]/40 text-xs font-semibold transition-all group shadow-sm"
          >
            <Plus className="w-4 h-4 text-[#6366F1] group-hover:scale-125 transition-transform" />
            <span className="truncate">Add Movie</span>
          </Link>

          <Link
            to="/admin/anime?create=true"
            className="flex items-center gap-2.5 p-3 rounded-xl bg-white/[0.03] hover:bg-[#F43F5E]/15 text-white/80 hover:text-white border border-white/[0.06] hover:border-[#F43F5E]/40 text-xs font-semibold transition-all group shadow-sm"
          >
            <Plus className="w-4 h-4 text-[#F43F5E] group-hover:scale-125 transition-transform" />
            <span className="truncate">Add Anime</span>
          </Link>

          <Link
            to="/admin/music?create=true"
            className="flex items-center gap-2.5 p-3 rounded-xl bg-white/[0.03] hover:bg-[#A855F7]/15 text-white/80 hover:text-white border border-white/[0.06] hover:border-[#A855F7]/40 text-xs font-semibold transition-all group shadow-sm"
          >
            <Plus className="w-4 h-4 text-[#A855F7] group-hover:scale-125 transition-transform" />
            <span className="truncate">Add Music</span>
          </Link>

          <Link
            to="/admin/games?create=true"
            className="flex items-center gap-2.5 p-3 rounded-xl bg-white/[0.03] hover:bg-[#22D3EE]/15 text-white/80 hover:text-white border border-white/[0.06] hover:border-[#22D3EE]/40 text-xs font-semibold transition-all group shadow-sm"
          >
            <Plus className="w-4 h-4 text-[#22D3EE] group-hover:scale-125 transition-transform" />
            <span className="truncate">Add Game</span>
          </Link>

          <Link
            to="/admin/users"
            className="flex items-center gap-2.5 p-3 rounded-xl bg-white/[0.03] hover:bg-emerald-500/15 text-white/80 hover:text-white border border-white/[0.06] hover:border-emerald-500/40 text-xs font-semibold transition-all group shadow-sm"
          >
            <Users className="w-4 h-4 text-emerald-400 group-hover:scale-125 transition-transform" />
            <span className="truncate">Manage Users</span>
          </Link>

          <Link
            to="/admin/homepage"
            className="flex items-center gap-2.5 p-3 rounded-xl bg-white/[0.03] hover:bg-amber-400/15 text-white/80 hover:text-white border border-white/[0.06] hover:border-amber-400/40 text-xs font-semibold transition-all group shadow-sm"
          >
            <Sparkles className="w-4 h-4 text-amber-400 group-hover:scale-125 transition-transform" />
            <span className="truncate">Curate Home</span>
          </Link>
        </div>
      </div>

      {/* 4. ACTIVITY & TOP CONTENT 4-PANEL DASHBOARD */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Panel 1: Recent Admin Activity Logs */}
        <div className="p-5 rounded-2xl bg-[#090C13] border border-white/[0.08] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/[0.06]">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-emerald-400" />
                <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                  Administrative Logs
                </h3>
              </div>
              <Link
                to="/admin/activity"
                className="text-[11px] text-emerald-400 hover:text-emerald-300 font-mono flex items-center gap-1 transition-colors"
              >
                <span>View All</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            <div className="divide-y divide-white/[0.04] max-h-80 overflow-y-auto pr-1">
              {recentActivities?.length > 0 ? (
                recentActivities.map((log) => {
                  const isCreate = log.action?.includes('CREATE') || log.action?.includes('ADD');
                  const isDelete = log.action?.includes('DELETE') || log.action?.includes('REMOVE');
                  const isUpdate = log.action?.includes('UPDATE') || log.action?.includes('EDIT');

                  const badgeColor = isCreate
                    ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/25'
                    : isDelete
                    ? 'text-rose-400 bg-rose-500/10 border-rose-500/25'
                    : isUpdate
                    ? 'text-cyan-400 bg-cyan-500/10 border-cyan-500/25'
                    : 'text-amber-400 bg-amber-500/10 border-amber-500/25';

                  return (
                    <div key={log._id} className="py-2.5 flex items-center justify-between text-xs gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border font-mono ${badgeColor}`}>
                            {log.action}
                          </span>
                          <span className="text-white/70 font-semibold truncate">
                            {log.admin?.name || 'Administrator'}
                          </span>
                        </div>
                        <p className="text-[11px] text-white/60 font-mono mt-1 truncate">
                          {log.details?.title || log.details?.action || log.targetType || 'System configuration change'}
                        </p>
                      </div>

                      <span className="text-[10px] text-white/60 font-mono whitespace-nowrap">
                        {formatTimeAgo(log.createdAt)}
                      </span>
                    </div>
                  );
                })
              ) : (
                <p className="text-xs text-white/60 py-8 text-center font-mono">
                  No administrative logs recorded yet.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Panel 2: Top Streamed Movies */}
        <div className="p-5 rounded-2xl bg-[#090C13] border border-white/[0.08] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/[0.06]">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#6366F1]" />
                <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                  Top Streamed Movies
                </h3>
              </div>
              <Link
                to="/admin/movies"
                className="text-[11px] text-[#6366F1] hover:text-indigo-300 font-mono flex items-center gap-1 transition-colors"
              >
                <span>Manage Movies</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            <div className="divide-y divide-white/[0.04] max-h-80 overflow-y-auto pr-1">
              {topMovies?.length > 0 ? (
                topMovies.map((m, idx) => (
                  <div key={m._id} className="py-2.5 flex items-center justify-between text-xs gap-3 group">
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`font-mono text-xs font-bold w-5 text-center ${
                          idx === 0
                            ? 'text-amber-400'
                            : idx === 1
                            ? 'text-slate-300'
                            : idx === 2
                            ? 'text-amber-600'
                            : 'text-white/60'
                        }`}
                      >
                        #{idx + 1}
                      </span>

                      {m.posterUrl && (
                        <img
                          src={m.posterUrl}
                          alt={m.title}
                          className="w-8 h-10 object-cover rounded-lg bg-white/5 flex-shrink-0"
                        />
                      )}

                      <div className="min-w-0">
                        <p className="font-bold text-white truncate max-w-[220px]">{m.title}</p>
                        <p className="text-[10px] text-amber-400/90 flex items-center gap-1 mt-0.5">
                          <Star className="w-3 h-3 fill-amber-400" />
                          <span>{m.rating ? m.rating.toFixed(1) : '8.5'} Rating</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right whitespace-nowrap">
                        <span className="font-mono font-bold text-white text-xs block">
                          {(m.views || 0).toLocaleString()}
                        </span>
                        <span className="text-[10px] text-white/60 font-mono">views</span>
                      </div>

                      <Link
                        to={`/admin/movies?edit=${m._id}`}
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-[#6366F1]/20 text-white/60 hover:text-[#6366F1] transition-colors"
                        title="Edit Movie"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-white/60 py-8 text-center font-mono">
                  No movie view statistics available.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Panel 3: Top Played Games */}
        <div className="p-5 rounded-2xl bg-[#090C13] border border-white/[0.08] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/[0.06]">
              <div className="flex items-center gap-2">
                <Gamepad2 className="w-4 h-4 text-[#22D3EE]" />
                <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                  Top Played Games
                </h3>
              </div>
              <Link
                to="/admin/games"
                className="text-[11px] text-[#22D3EE] hover:text-cyan-300 font-mono flex items-center gap-1 transition-colors"
              >
                <span>Manage Games</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            <div className="divide-y divide-white/[0.04] max-h-80 overflow-y-auto pr-1">
              {topGames?.length > 0 ? (
                topGames.map((g, idx) => (
                  <div key={g._id} className="py-2.5 flex items-center justify-between text-xs gap-3 group">
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`font-mono text-xs font-bold w-5 text-center ${
                          idx === 0
                            ? 'text-cyan-400'
                            : idx === 1
                            ? 'text-slate-300'
                            : idx === 2
                            ? 'text-amber-600'
                            : 'text-white/60'
                        }`}
                      >
                        #{idx + 1}
                      </span>

                      {g.thumbnail && (
                        <img
                          src={g.thumbnail}
                          alt={g.title}
                          className="w-10 h-7 object-cover rounded-lg bg-white/5 flex-shrink-0"
                        />
                      )}

                      <div className="min-w-0">
                        <p className="font-bold text-white truncate max-w-[220px]">{g.title}</p>
                        <p className="text-[10px] text-[#22D3EE] flex items-center gap-1 mt-0.5">
                          <span>{g.rating ? `${g.rating} ★` : '4.8 ★'}</span>
                          <span>•</span>
                          <span>Instant Play</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right whitespace-nowrap">
                        <span className="font-mono font-bold text-white text-xs block">
                          {(g.plays || 0).toLocaleString()}
                        </span>
                        <span className="text-[10px] text-white/60 font-mono">sessions</span>
                      </div>

                      <Link
                        to={`/admin/games?edit=${g._id}`}
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-[#22D3EE]/20 text-white/60 hover:text-[#22D3EE] transition-colors"
                        title="Edit Game"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-white/60 py-8 text-center font-mono">
                  No game play statistics available yet.
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Panel 4: Recently Joined Users */}
        <div className="p-5 rounded-2xl bg-[#090C13] border border-white/[0.08] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/[0.06]">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-emerald-400" />
                <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                  Recent User Registrations
                </h3>
              </div>
              <Link
                to="/admin/users"
                className="text-[11px] text-emerald-400 hover:text-emerald-300 font-mono flex items-center gap-1 transition-colors"
              >
                <span>View Directory</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            <div className="divide-y divide-white/[0.04] max-h-80 overflow-y-auto pr-1">
              {recentUsers?.length > 0 ? (
                recentUsers.map((u) => (
                  <div key={u._id} className="py-2.5 flex items-center justify-between text-xs gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={u.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80'}
                        alt={u.name}
                        className="w-8 h-8 rounded-full object-cover border border-white/10 flex-shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="font-bold text-white truncate max-w-[180px]">{u.name}</p>
                        <p className="text-[11px] text-white/60 truncate">{u.email}</p>
                      </div>
                    </div>

                    <div className="text-right whitespace-nowrap">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full font-mono uppercase tracking-wider ${
                          u.role === 'SUPER_ADMIN'
                            ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                            : u.role === 'ADMIN'
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                            : 'bg-white/5 text-white/60 border border-white/10'
                        }`}
                      >
                        {u.role}
                      </span>
                      <span className="text-[10px] text-white/60 font-mono block mt-0.5">
                        {formatTimeAgo(u.createdAt)}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-xs text-white/60 py-8 text-center font-mono">
                  No recent user registrations.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminOverview;
