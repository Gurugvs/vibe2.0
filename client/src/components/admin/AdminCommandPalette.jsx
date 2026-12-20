import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  LayoutDashboard,
  Film,
  Tv,
  Music,
  Gamepad2,
  Users,
  Settings,
  BarChart3,
  History,
  Sliders,
  FolderTree,
  Radio,
  Shield,
  Plus,
  ExternalLink,
  Sparkles,
  Command,
  ArrowRight,
  X
} from 'lucide-react';

const PALETTE_ITEMS = [
  // Direct Quick Actions
  { id: 'act-movie', category: 'Actions', title: 'Add New Movie', path: '/admin/movies?create=true', icon: Plus, color: '#6366F1' },
  { id: 'act-anime', category: 'Actions', title: 'Add New Anime Series', path: '/admin/anime?create=true', icon: Plus, color: '#F43F5E' },
  { id: 'act-music', category: 'Actions', title: 'Add New Music Track', path: '/admin/music?create=true', icon: Plus, color: '#A855F7' },
  { id: 'act-game', category: 'Actions', title: 'Add New Web Game', path: '/admin/games?create=true', icon: Plus, color: '#22D3EE' },
  { id: 'act-settings', category: 'Actions', title: 'System & Security Settings', path: '/admin/settings', icon: Settings, color: '#10B981' },

  // Admin Navigation
  { id: 'nav-overview', category: 'Admin Pages', title: 'Mission Control Overview', path: '/admin', icon: LayoutDashboard, color: '#10B981' },
  { id: 'nav-movies', category: 'Admin Pages', title: 'Movies Management', path: '/admin/movies', icon: Film, color: '#6366F1' },
  { id: 'nav-anime', category: 'Admin Pages', title: 'Anime Management', path: '/admin/anime', icon: Tv, color: '#F43F5E' },
  { id: 'nav-music', category: 'Admin Pages', title: 'Music Management', path: '/admin/music', icon: Music, color: '#A855F7' },
  { id: 'nav-games', category: 'Admin Pages', title: 'Games Management', path: '/admin/games', icon: Gamepad2, color: '#22D3EE' },
  { id: 'nav-movie-page', category: 'Page Controls', title: 'Movie Page Full Control', path: '/admin/movies?tab=page-control', icon: Film, color: '#6366F1' },
  { id: 'nav-anime-page', category: 'Page Controls', title: 'Anime Page Full Control', path: '/admin/anime?tab=page-control', icon: Tv, color: '#F43F5E' },
  { id: 'nav-game-page', category: 'Page Controls', title: 'Game Page Full Control', path: '/admin/games?tab=page-control', icon: Gamepad2, color: '#22D3EE' },
  { id: 'nav-music-page', category: 'Page Controls', title: 'Music Page Full Control', path: '/admin/music?tab=page-control', icon: Music, color: '#A855F7' },
  { id: 'nav-users', category: 'Admin Pages', title: 'User Accounts & Roles', path: '/admin/users', icon: Users, color: '#39FF88' },
  { id: 'nav-analytics', category: 'Admin Pages', title: 'Analytics & Telemetry', path: '/admin/analytics', icon: BarChart3, color: '#3B82F6' },
  { id: 'nav-activity', category: 'Admin Pages', title: 'System Activity Logs', path: '/admin/activity', icon: History, color: '#EC4899' },
  { id: 'nav-home', category: 'Admin Pages', title: 'Homepage Hero & Layout', path: '/admin/homepage', icon: Sliders, color: '#F59E0B' },
  { id: 'nav-categories', category: 'Admin Pages', title: 'Genre & Categories', path: '/admin/categories', icon: FolderTree, color: '#14B8A6' },
  { id: 'nav-sources', category: 'Admin Pages', title: 'Content Sources & Feeds', path: '/admin/sources', icon: Radio, color: '#8B5CF6' },
  { id: 'nav-roles', category: 'Admin Pages', title: 'Permissions & Roles', path: '/admin/roles', icon: Shield, color: '#10B981' },

  // Public Live Site shortcuts
  { id: 'live-home', category: 'Live Site', title: 'Live Homepage', path: '/', isExternal: true, icon: ExternalLink, color: '#FFC900' },
  { id: 'live-movies', category: 'Live Site', title: 'Live Movies Portal', path: '/movies', isExternal: true, icon: ExternalLink, color: '#6366F1' },
  { id: 'live-anime', category: 'Live Site', title: 'Live Anime Portal', path: '/anime', isExternal: true, icon: ExternalLink, color: '#F43F5E' },
  { id: 'live-music', category: 'Live Site', title: 'Live Music Portal', path: '/music', isExternal: true, icon: ExternalLink, color: '#A855F7' },
  { id: 'live-games', category: 'Live Site', title: 'Live Games Portal', path: '/games', isExternal: true, icon: ExternalLink, color: '#22D3EE' }
];

const AdminCommandPalette = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const navigate = useNavigate();
  const inputRef = useRef(null);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  // Filter items
  const filtered = PALETTE_ITEMS.filter((item) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      item.title.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.path.toLowerCase().includes(q)
    );
  });

  // Handle keyboard navigation
  const handleKeyDown = (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % (filtered.length || 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + filtered.length) % (filtered.length || 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const selected = filtered[selectedIndex];
      if (selected) {
        handleSelect(selected);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  const handleSelect = (item) => {
    onClose();
    if (item.isExternal) {
      window.open(item.path, '_blank');
    } else {
      navigate(item.path);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 sm:px-6">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-md"
          />

          {/* Palette Dialog */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            transition={{ type: 'spring', stiffness: 380, damping: 28 }}
            className="relative w-full max-w-2xl rounded-2xl bg-[#0A0D14]/95 border border-emerald-500/30 shadow-[0_25px_60px_rgba(0,0,0,0.9)] overflow-hidden text-white"
          >
            {/* Top Specular Glow */}
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-emerald-400 to-transparent" />

            {/* Input Header */}
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/10">
              <Search className="w-5 h-5 text-emerald-400 flex-shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setSelectedIndex(0);
                }}
                onKeyDown={handleKeyDown}
                placeholder="Type a command, page name, or quick action..."
                className="w-full bg-transparent text-sm sm:text-base text-white placeholder-white/40 focus:outline-none"
              />
              <button
                onClick={onClose}
                className="p-1 rounded-lg text-white/40 hover:text-white hover:bg-white/10 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Results List */}
            <div className="max-h-[60vh] overflow-y-auto p-2 space-y-1">
              {filtered.length > 0 ? (
                filtered.map((item, index) => {
                  const Icon = item.icon;
                  const isSelected = index === selectedIndex;

                  return (
                    <div
                      key={item.id}
                      onClick={() => handleSelect(item)}
                      onMouseEnter={() => setSelectedIndex(index)}
                      className={`
                        flex items-center justify-between px-3.5 py-2.5 rounded-xl cursor-pointer transition-all
                        ${
                          isSelected
                            ? 'bg-emerald-500/20 text-white border border-emerald-500/40 shadow-[0_0_20px_rgba(57,255,136,0.15)]'
                            : 'hover:bg-white/[0.04] text-white/80'
                        }
                      `}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 border"
                          style={{
                            backgroundColor: `${item.color}15`,
                            borderColor: `${item.color}40`,
                            color: item.color
                          }}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold truncate">{item.title}</p>
                          <p className="text-[10px] text-white/40 font-mono truncate">{item.path}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span
                          className="text-[10px] font-bold px-2 py-0.5 rounded-full font-mono uppercase tracking-wider"
                          style={{
                            backgroundColor: `${item.color}20`,
                            color: item.color
                          }}
                        >
                          {item.category}
                        </span>
                        {isSelected && <ArrowRight className="w-4 h-4 text-emerald-400" />}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="py-12 text-center text-white/40 text-xs font-mono">
                  No matching admin commands found for "{query}".
                </div>
              )}
            </div>

            {/* Footer with Keyboard Hints */}
            <div className="px-4 py-2.5 border-t border-white/10 bg-white/[0.02] flex items-center justify-between text-[11px] text-white/40 font-mono">
              <div className="flex items-center gap-4">
                <span><kbd className="px-1.5 py-0.5 rounded bg-white/10 text-white/80">↑</kbd> <kbd className="px-1.5 py-0.5 rounded bg-white/10 text-white/80">↓</kbd> Navigate</span>
                <span><kbd className="px-1.5 py-0.5 rounded bg-white/10 text-white/80">↵</kbd> Select</span>
                <span><kbd className="px-1.5 py-0.5 rounded bg-white/10 text-white/80">ESC</kbd> Close</span>
              </div>
              <span className="text-emerald-400 font-bold">VIBE CONTROL HUD</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default AdminCommandPalette;
