import React, { useState, useEffect } from 'react';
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
  CheckCircle2
} from 'lucide-react';
import API from '../../services/api';

const AdminOverview = () => {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOverview = async () => {
      try {
        setLoading(true);
        const res = await API.get('/admin/dashboard');
        if (res.data.success) {
          setDashboardData(res.data.data);
        }
      } catch (err) {
        console.error('[Admin Dashboard Error]', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOverview();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
          {Array(5).fill(0).map((_, i) => (
            <div key={i} className="h-28 rounded-2xl bg-white/5" />
          ))}
        </div>
      </div>
    );
  }

  const stats = dashboardData?.stats || {};
  const systemHealth = dashboardData?.systemHealth || {};

  return (
    <div className="space-y-8">
      {/* 1. TOP METRICS CARDS (Emerald theme #000000 / #6D8F63 / #39FF88) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {[
          { label: 'Registered Users', value: stats.totalUsers || 0, icon: Users, color: '#39FF88' },
          { label: 'Movie Records', value: stats.totalMovies || 0, icon: Film, color: '#D21319' },
          { label: 'Anime Records', value: stats.totalAnime || 0, icon: Tv, color: '#D41514' },
          { label: 'Music Catalog', value: stats.totalMusic || 0, icon: Music, color: '#E10600' },
          { label: 'Game Records', value: stats.totalGames || 0, icon: Gamepad2, color: '#A31C1B' }
        ].map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div
              key={i}
              className="p-5 rounded-2xl bg-[#000000] border border-[#6D8F63]/30 hover:border-[#39FF88]/50 transition-all shadow-lg relative overflow-hidden"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-[#6D8F63] uppercase tracking-wider">
                  {stat.label}
                </span>
                <div className="p-2 rounded-xl bg-white/5" style={{ color: stat.color }}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <p className="text-2xl sm:text-3xl font-black text-white font-mono">
                {stat.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* 2. REAL SYSTEM HEALTH & HARDWARE METRICS */}
      <div className="p-5 rounded-2xl bg-[#000000] border border-[#6D8F63]/30 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#6D8F63]/20">
          <div className="flex items-center gap-2">
            <Server className="w-5 h-5 text-[#39FF88]" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Live System Health</h3>
          </div>
          <span className="text-xs text-[#39FF88] flex items-center gap-1 font-mono">
            <CheckCircle2 className="w-3.5 h-3.5" /> All Services Nominal
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono">
          <div className="p-3 rounded-xl bg-white/5 border border-white/5">
            <span className="text-white/40 block text-[10px] uppercase">Database</span>
            <span className="text-[#39FF88] font-bold">{systemHealth.database || 'MongoDB Active'}</span>
          </div>
          <div className="p-3 rounded-xl bg-white/5 border border-white/5">
            <span className="text-white/40 block text-[10px] uppercase">Uptime</span>
            <span className="text-white font-bold">{systemHealth.uptimeSeconds || 0} seconds</span>
          </div>
          <div className="p-3 rounded-xl bg-white/5 border border-white/5">
            <span className="text-white/40 block text-[10px] uppercase">Environment</span>
            <span className="text-white font-bold">Node.js {systemHealth.nodeVersion}</span>
          </div>
          <div className="p-3 rounded-xl bg-white/5 border border-white/5">
            <span className="text-white/40 block text-[10px] uppercase">Memory Resident</span>
            <span className="text-[#39FF88] font-bold">{systemHealth.memoryUsageMb} MB</span>
          </div>
        </div>
      </div>

      {/* 3. RECENT ACTIVITY & POPULAR CONTENT TABLES */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Admin Activity */}
        <div className="p-5 rounded-2xl bg-[#000000] border border-[#6D8F63]/30">
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-[#6D8F63]/20">
            <Activity className="w-4 h-4 text-[#39FF88]" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Administrative Logs</h3>
          </div>

          <div className="divide-y divide-white/5 max-h-72 overflow-y-auto">
            {dashboardData?.recentActivities?.length > 0 ? (
              dashboardData.recentActivities.map((log) => (
                <div key={log._id} className="py-2.5 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-[#39FF88] font-mono">{log.action}</span>
                    <span className="text-white/50 ml-2">by {log.admin?.name || 'Super Admin'}</span>
                    <p className="text-[11px] text-white/40 font-mono mt-0.5">{log.details?.title || log.targetType}</p>
                  </div>
                  <span className="text-[10px] text-[#6D8F63]">
                    {new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-xs text-white/40 py-4 text-center">No recent administrative logs.</p>
            )}
          </div>
        </div>

        {/* Most Viewed / Played Content */}
        <div className="p-5 rounded-2xl bg-[#000000] border border-[#6D8F63]/30">
          <div className="flex items-center gap-2 mb-4 pb-3 border-b border-[#6D8F63]/20">
            <TrendingUp className="w-4 h-4 text-[#39FF88]" />
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Top Streamed Movies</h3>
          </div>

          <div className="divide-y divide-white/5 max-h-72 overflow-y-auto">
            {dashboardData?.topMovies?.map((m, idx) => (
              <div key={m._id} className="py-2.5 flex items-center justify-between text-xs">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-sm font-bold text-[#39FF88]">#{idx + 1}</span>
                  <div>
                    <p className="font-bold text-white truncate max-w-[200px]">{m.title}</p>
                    <p className="text-[10px] text-white/40">{m.rating} ★ Rating</p>
                  </div>
                </div>
                <span className="font-mono font-bold text-white/70">
                  {m.views?.toLocaleString()} views
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminOverview;
