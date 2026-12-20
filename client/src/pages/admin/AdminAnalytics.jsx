import React, { useState, useEffect } from 'react';
import { BarChart3, TrendingUp, Headphones, Eye, BookmarkCheck, PieChart } from 'lucide-react';
import API from '../../services/api';

const AdminAnalytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await API.get('/admin/analytics');
      if (res.data.success) {
        setAnalytics(res.data.data);
      } else {
        setError('Failed to load analytics.');
      }
    } catch (err) {
      console.error('[Analytics Fetch Error]', err);
      setError(err.response?.data?.message || 'Failed to load analytics data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-64 rounded-2xl bg-white/5" />
      </div>
    );
  }

  const topGenres = analytics?.topGenres || [];

  return (
    <div className="space-y-8">
      <div className="pb-4 border-b border-[#6D8F63]/25">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-[#39FF88]" />
          <span>Platform Telemetry & Engagement Analytics</span>
        </h2>
        <p className="text-xs text-[#94B88A]">Real aggregate metrics across all entertainment sectors</p>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/30 flex items-center justify-between gap-3">
          <span className="text-xs text-red-200 font-semibold">{error}</span>
          <button
            type="button"
            onClick={fetchAnalytics}
            className="px-3 py-1.5 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-xs font-bold text-red-200 cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Aggregate Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl bg-[#000000] border border-[#6D8F63]/30 shadow-xl">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-[#94B88A] uppercase tracking-wider">Total Video Views</span>
            <Eye className="w-5 h-5 text-[#39FF88]" />
          </div>
          <p className="text-3xl font-black text-white font-mono">
            {analytics?.totalViews?.toLocaleString() || 0}
          </p>
          <span className="text-[11px] text-[#39FF88] block mt-1">Aggregated across Movies & Anime</span>
        </div>

        <div className="p-6 rounded-2xl bg-[#000000] border border-[#6D8F63]/30 shadow-xl">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-[#94B88A] uppercase tracking-wider">Total Audio Streams</span>
            <Headphones className="w-5 h-5 text-[#39FF88]" />
          </div>
          <p className="text-3xl font-black text-white font-mono">
            {analytics?.totalPlays?.toLocaleString() || 0}
          </p>
          <span className="text-[11px] text-[#39FF88] block mt-1">Recorded via Floating Music Player</span>
        </div>

        <div className="p-6 rounded-2xl bg-[#000000] border border-[#6D8F63]/30 shadow-xl">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-semibold text-[#94B88A] uppercase tracking-wider">Saved Library Items</span>
            <BookmarkCheck className="w-5 h-5 text-[#39FF88]" />
          </div>
          <p className="text-3xl font-black text-white font-mono">
            {analytics?.libraryCount?.toLocaleString() || 0}
          </p>
          <span className="text-[11px] text-[#39FF88] block mt-1">User favorites & personal watchlists</span>
        </div>
      </div>

      {/* Top Genres Distribution Bar Chart */}
      <div className="p-6 rounded-2xl bg-[#000000] border border-[#6D8F63]/30">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider mb-6 flex items-center gap-2">
          <PieChart className="w-4 h-4 text-[#39FF88]" />
          <span>Top Genres by Title Volume</span>
        </h3>

        <div className="space-y-4">
          {topGenres.map((g) => {
            const maxVal = topGenres[0]?.count || 1;
            const pct = (g.count / maxVal) * 100;
            return (
              <div key={g._id} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-white">{g._id}</span>
                  <span className="font-mono text-[#39FF88]">{g.count} titles</span>
                </div>
                <div className="w-full h-3 bg-white/5 rounded-full overflow-hidden border border-white/5">
                  <div
                    className="h-full bg-gradient-to-r from-[#6D8F63] to-[#39FF88] rounded-full transition-all duration-700"
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default AdminAnalytics;
