import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Gamepad2, Plus, Edit, Trash2, Search, ExternalLink, Play, Film, Download, Rocket, Sparkles, CheckCircle, Cpu, HardDrive, Monitor, Camera, Image as ImageIcon, X, Wand2 } from 'lucide-react';
import API from '../../services/api';
import AdminConfirmModal, { AdminToast } from '../../components/admin/AdminConfirmModal';
import SectorPageControl from './SectorPageControl';
import GlassModal from '../../components/common/GlassModal';
import GlassButton from '../../components/common/GlassButton';

const AdminGames = () => {
  const [games, setGames] = useState([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [genreFilter, setGenreFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const [viewMode, setViewMode] = useState(() => (searchParams.get('tab') === 'page-control' ? 'page-control' : 'catalog'));

  useEffect(() => {
    if (searchParams.get('create') === 'true') {
      handleOpenAdd();
      searchParams.delete('create');
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams]);

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGame, setEditingGame] = useState(null);
  const [newScreenshotUrl, setNewScreenshotUrl] = useState('');
  const [featuredFilter, setFeaturedFilter] = useState('all'); // 'all' | 'featured'
  const [toast, setToast] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const showToast = (text, type = 'success') => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 3200);
  };
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    genre: 'Action',
    platform: 'Web, PC',
    developer: '',
    publisher: '',
    releaseYear: 2024,
    rating: 9.0,
    thumbnail: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=600&q=80',
    banner: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1920&q=80',
    trailerUrl: '',
    steamUrl: '',
    streamUrl: '',
    screenshots: [],
    downloadUrl: '',
    launchUrl: '',
    canIRunItUrl: '',
    systemRequirements: {
      os: 'Windows 10/11 64-bit',
      processor: 'Intel Core i5-8400 / AMD Ryzen 5 2600',
      memory: '8 GB RAM',
      graphics: 'NVIDIA GeForce GTX 1060 6GB',
      storage: '50 GB available space'
    },
    recommendedRequirements: {
      os: 'Windows 11 64-bit',
      processor: 'Intel Core i7-10700K / AMD Ryzen 7 5800X',
      memory: '16 GB RAM',
      graphics: 'NVIDIA GeForce RTX 3060 (8GB/12GB) / AMD Radeon RX 6600 XT',
      storage: 'SSD with 50 GB available space'
    },
    isEmbedded: true,
    gameType: 'playable_2048',
    isPublished: true,
    featured: false
  });
  const [actionLoading, setActionLoading] = useState(false);
  const [autofillLoading, setAutofillLoading] = useState(false);
  const [autofillStatus, setAutofillStatus] = useState('');

  // 1-Click Game Auto-Fill Engine
  const handleAutofill = async (customTitle) => {
    const query = (customTitle || formData.title || '').trim();
    if (!query) {
      showToast('Please enter a game title first (e.g. Cyberpunk 2077, Elden Ring, Hollow Knight, GTA V)', 'error');
      return;
    }

    setAutofillLoading(true);
    setAutofillStatus('');
    try {
      const res = await API.get(`/games/autofill?title=${encodeURIComponent(query)}`);
      if (res.data?.success && res.data?.data) {
        const d = res.data.data;
        setFormData(prev => ({
          ...prev,
          title: d.title || prev.title,
          genre: d.genre || prev.genre,
          platform: d.platform || prev.platform,
          rating: d.rating || prev.rating,
          thumbnail: d.thumbnail || prev.thumbnail,
          banner: d.banner || prev.banner,
          trailerUrl: d.trailerUrl || prev.trailerUrl,
          steamUrl: d.steamUrl || prev.steamUrl,
          streamUrl: d.streamUrl || prev.streamUrl,
          screenshots: (d.screenshots && d.screenshots.length > 0) ? d.screenshots : prev.screenshots,
          downloadUrl: d.downloadUrl || prev.downloadUrl,
          launchUrl: d.launchUrl || prev.launchUrl,
          developer: d.developer || prev.developer,
          publisher: d.publisher || prev.publisher,
          releaseYear: d.releaseYear || prev.releaseYear,
          description: d.description || prev.description,
          systemRequirements: d.systemRequirements || prev.systemRequirements
        }));
        setAutofillStatus(`Successfully fetched Steam Store data for "${d.title}"!`);
        setTimeout(() => setAutofillStatus(''), 4500);
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not find details for this game title. Please enter details manually.', 'error');
    } finally {
      setAutofillLoading(false);
    }
  };

  useEffect(() => {
    fetchGames();
  }, [genreFilter]);

  const fetchGames = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (genreFilter !== 'All') params.append('genre', genreFilter);
      if (search) params.append('search', search);
      params.append('limit', '50');

      const res = await API.get(`/games?${params.toString()}`);
      if (res.data.success) {
        setGames(res.data.data);
        setTotal(res.data.total);
      }
    } catch (err) {
      console.error('[Admin Games Error]', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchGames();
  };

  const handleOpenAdd = () => {
    setEditingGame(null);
    setAutofillStatus('');
    setNewScreenshotUrl('');
    setFormData({
      title: '',
      description: '',
      genre: 'Action',
      platform: 'Web, PC',
      developer: 'VIBE Studios',
      publisher: 'VIBE Media',
      releaseYear: 2024,
      rating: 9.0,
      thumbnail: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=600&q=80',
      banner: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1920&q=80',
      trailerUrl: '',
      steamUrl: '',
      streamUrl: '',
      screenshots: [],
      downloadUrl: '',
      launchUrl: '',
      canIRunItUrl: '',
      systemRequirements: {
        os: 'Windows 10/11 64-bit',
        processor: 'Intel Core i5-8400 / AMD Ryzen 5 2600',
        memory: '8 GB RAM',
        graphics: 'NVIDIA GeForce GTX 1060 6GB',
        storage: '50 GB available space'
      },
      recommendedRequirements: {
        os: 'Windows 11 64-bit',
        processor: 'Intel Core i7-10700K / AMD Ryzen 7 5800X',
        memory: '16 GB RAM',
        graphics: 'NVIDIA GeForce RTX 3060 (8GB/12GB) / AMD Radeon RX 6600 XT',
        storage: 'SSD with 50 GB available space'
      },
      isEmbedded: true,
      gameType: 'playable_2048',
      isPublished: true,
      featured: false
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (game) => {
    setEditingGame(game);
    setAutofillStatus('');
    setNewScreenshotUrl('');
    setFormData({
      ...game,
      trailerUrl: game.trailerUrl || '',
      steamUrl: game.steamUrl || '',
      streamUrl: game.streamUrl || '',
      screenshots: Array.isArray(game.screenshots) ? game.screenshots : [],
      downloadUrl: game.downloadUrl || '',
      launchUrl: game.launchUrl || '',
      canIRunItUrl: game.canIRunItUrl || '',
      systemRequirements: game.systemRequirements || {
        os: 'Windows 10/11 64-bit',
        processor: 'Intel Core i5-8400 / AMD Ryzen 5 2600',
        memory: '8 GB RAM',
        graphics: 'NVIDIA GeForce GTX 1060 6GB',
        storage: '50 GB available space'
      },
      recommendedRequirements: game.recommendedRequirements || {
        os: 'Windows 11 64-bit',
        processor: 'Intel Core i7-10700K / AMD Ryzen 7 5800X',
        memory: '16 GB RAM',
        graphics: 'NVIDIA GeForce RTX 3060 (8GB/12GB) / AMD Radeon RX 6600 XT',
        storage: 'SSD with 50 GB available space'
      },
      platform: Array.isArray(game.platform) ? game.platform.join(', ') : game.platform,
      featured: Boolean(game.featured)
    });
    setIsModalOpen(true);
  };

  const handleAddScreenshot = () => {
    const raw = newScreenshotUrl.trim();
    if (!raw) return;
    const urls = raw.split(/[\n,]+/).map(u => u.trim()).filter(Boolean);
    if (urls.length === 0) return;
    setFormData(prev => ({
      ...prev,
      screenshots: [...(prev.screenshots || []), ...urls]
    }));
    setNewScreenshotUrl('');
  };

  const handleRemoveScreenshot = (indexToRemove) => {
    setFormData(prev => ({
      ...prev,
      screenshots: (prev.screenshots || []).filter((_, idx) => idx !== indexToRemove)
    }));
  };

  const handleExtractTrailerStills = () => {
    const url = formData.trailerUrl || '';
    let videoId = null;
    const m = url.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/);
    if (m) videoId = m[1];

    const extracted = [
      formData.banner,
      formData.thumbnail,
      videoId ? `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg` : null,
      videoId ? `https://img.youtube.com/vi/${videoId}/hqdefault.jpg` : null,
      videoId ? `https://img.youtube.com/vi/${videoId}/sddefault.jpg` : null
    ].filter(Boolean);

    setFormData(prev => ({
      ...prev,
      screenshots: Array.from(new Set([...(prev.screenshots || []), ...extracted]))
    }));
  };

  const handleToggleFeature = async (game) => {
    try {
      const res = await API.put(`/games/${game._id}/toggle-feature`);
      if (res.data?.success) {
        fetchGames();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not toggle featured spotlight', 'error');
    }
  };

  const handleTogglePublish = async (game) => {
    try {
      await API.put(`/games/${game._id}`, { isPublished: !game.isPublished });
      showToast(`${game.title} ${game.isPublished ? 'unpublished' : 'published'}`);
      fetchGames();
    } catch (err) {
      showToast('Could not update status', 'error');
    }
  };

  const handleDelete = (id) => {
    setConfirmDeleteId(id);
  };

  const confirmDelete = async () => {
    if (!confirmDeleteId) return;
    try {
      await API.delete(`/games/${confirmDeleteId}`);
      showToast('Game title deleted');
      setConfirmDeleteId(null);
      fetchGames();
    } catch (err) {
      showToast('Delete failed', 'error');
      setConfirmDeleteId(null);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const payload = {
        ...formData,
        platform: typeof formData.platform === 'string'
          ? formData.platform.split(',').map(s => s.trim()).filter(Boolean)
          : formData.platform,
        releaseYear: parseInt(formData.releaseYear) || 2024,
        rating: parseFloat(formData.rating) || 9.0
      };

      if (editingGame) {
        await API.put(`/games/${editingGame._id}`, payload);
      } else {
        await API.post('/games', payload);
      }

      setIsModalOpen(false);
      showToast(editingGame ? 'Game updated' : 'Game created');
      fetchGames();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save game', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminToast toast={toast} />
      <AdminConfirmModal
        isOpen={!!confirmDeleteId}
        title="Delete Game Title"
        message="Are you sure you want to delete this game title?"
        confirmText="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setConfirmDeleteId(null)}
      />
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pb-5 border-b border-white/10">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#22D3EE]/15 text-[#22D3EE] border border-[#22D3EE]/30">
              <Gamepad2 className="w-5 h-5" />
            </div>
            <span>Games Management ({total})</span>
          </h2>
          <p className="text-xs text-white/50 mt-1">Playable web browser games, official external launchers, and system requirement specs</p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#22D3EE] text-black text-xs font-bold shadow-[0_0_20px_rgba(34,211,238,0.3)] hover:bg-[#06b6d4] transition-all active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Add Game</span>
        </button>
      </div>

      <div className="flex items-center gap-2 border-b border-white/10 pb-3">
        <button
          type="button"
          onClick={() => {
            setViewMode('catalog');
            searchParams.delete('tab');
            setSearchParams(searchParams, { replace: true });
          }}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            viewMode === 'catalog'
              ? 'bg-[#22D3EE] text-black shadow-[0_0_15px_rgba(34,211,238,0.35)]'
              : 'bg-white/5 text-white/60 hover:text-white hover:bg-white/10'
          }`}
        >
          Catalog Manager ({total})
        </button>
        <button
          type="button"
          onClick={() => {
            setViewMode('page-control');
            searchParams.set('tab', 'page-control');
            setSearchParams(searchParams, { replace: true });
          }}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            viewMode === 'page-control'
              ? 'bg-[#22D3EE] text-black shadow-[0_0_15px_rgba(34,211,238,0.35)]'
              : 'bg-white/5 text-white/60 hover:text-white hover:bg-white/10'
          }`}
        >
          Games Page Control (Banners, Spotlights & Genres)
        </button>
      </div>

      {viewMode === 'page-control' ? (
        <SectorPageControl sector="games" embedded />
      ) : (
        <>
      {/* Filter Tabs & Search Toolbar */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setFeaturedFilter('all')}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              featuredFilter === 'all'
                ? 'bg-[#22D3EE] text-black shadow-[0_0_15px_rgba(34,211,238,0.35)]'
                : 'bg-white/5 text-white/60 hover:text-white hover:bg-white/10'
            }`}
          >
            All Games ({total})
          </button>

          <button
            onClick={() => setFeaturedFilter('featured')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              featuredFilter === 'featured'
                ? 'bg-[#22D3EE] text-black shadow-[0_0_15px_rgba(34,211,238,0.35)]'
                : 'bg-white/5 text-[#22D3EE] hover:bg-[#22D3EE]/15 border border-[#22D3EE]/30'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 fill-current" />
            <span>Hero Banner Spotlight ({games.filter(g => g.featured).length})</span>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <form onSubmit={handleSearchSubmit} className="relative sm:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/60" />
            <input
              type="text"
              placeholder="Search game title or developer..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-white/40 focus:outline-none focus:border-[#22D3EE] focus:bg-white/[0.07] transition-all"
            />
          </form>

          <select
            value={genreFilter}
            onChange={(e) => setGenreFilter(e.target.value)}
            className="px-3.5 py-2 rounded-xl bg-[#0B0E17] border border-white/10 text-xs text-white focus:outline-none focus:border-[#22D3EE]"
          >
            <option value="All">All Categories</option>
            <option value="Puzzle">Puzzle</option>
            <option value="Arcade">Arcade</option>
            <option value="RPG">RPG</option>
            <option value="Action">Action</option>
            <option value="Racing">Racing</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-white/10 overflow-hidden bg-[#0A0D14]/90 backdrop-blur-xl shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-white/[0.03] border-b border-white/10 text-white/50 uppercase tracking-wider font-mono text-[11px]">
              <tr>
                <th className="py-3 px-4">Game & Genre</th>
                <th className="py-3 px-4">Platforms</th>
                <th className="py-3 px-4">Engine / Launcher</th>
                <th className="py-3 px-4">Rating & Plays</th>
                <th className="py-3 px-4">Publish State</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {games.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-white/60">
                    <Gamepad2 className="w-8 h-8 mx-auto mb-2 opacity-30 text-[#22D3EE]" />
                    <p className="text-sm font-semibold text-white/60">No game records found</p>
                    <p className="text-xs text-white/60 mt-1">Use "+ Add Game" to publish browser or launchable games.</p>
                  </td>
                </tr>
              ) : (
                (featuredFilter === 'featured' ? games.filter(g => g.featured) : games).map((g) => (
                  <tr key={g._id} className="hover:bg-white/5 transition-colors">
                    <td className="py-3 px-4 flex items-center gap-3">
                      <img
                        src={g.thumbnail}
                        alt={g.title}
                        className="w-12 h-8 object-cover rounded-md bg-white/5 flex-shrink-0"
                      />
                      <div>
                        <div className="flex items-center gap-1.5">
                          <p className="font-bold text-white max-w-[180px] truncate">{g.title}</p>
                          {g.featured && (
                            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded-full text-[9px] font-black tracking-wider uppercase bg-amber-400/20 text-amber-400 border border-amber-400/40 shadow-[0_0_8px_rgba(251,191,36,0.25)]">
                              <Sparkles className="w-2.5 h-2.5 fill-amber-400" />
                              <span>HERO</span>
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#39FF88]">{g.genre}</p>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-white/60">
                      {Array.isArray(g.platform)
                        ? g.platform.slice(0, 2).join(', ')
                        : (typeof g.platform === 'string' ? g.platform : '—')}
                    </td>
                  <td className="py-3 px-4 font-mono">
                    {g.isEmbedded ? (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-[#39FF88] text-[10px] font-bold">
                        Browser Playable ({g.gameType})
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full bg-white/10 text-white/70 text-[10px]">
                        External Launch
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-4 font-mono">
                    <span className="font-bold text-amber-400">{g.rating} ★</span>
                    <span className="text-white/60 block text-[10px]">{g.plays?.toLocaleString() || 0} plays</span>
                  </td>
                  <td className="py-3 px-4">
                    <button
                      onClick={() => handleTogglePublish(g)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold font-mono ${
                        g.isPublished
                          ? 'bg-[#39FF88]/20 text-[#39FF88] border border-[#39FF88]/40'
                          : 'bg-red-500/20 text-red-400 border border-red-500/30'
                      }`}
                    >
                      {g.isPublished ? 'PUBLISHED' : 'DRAFT'}
                    </button>
                  </td>
                  <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                    {g.trailerUrl && (
                      <a
                        href={g.trailerUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block p-1.5 rounded-lg bg-amber-400/10 text-amber-400 hover:bg-amber-400/20 transition-colors"
                        title="Watch Trailer"
                      >
                        <Film className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {g.downloadUrl && (
                      <a
                        href={g.downloadUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        download
                        className="inline-block p-1.5 rounded-lg bg-[#39FF88]/10 text-[#39FF88] hover:bg-[#39FF88]/20 transition-colors"
                        title="Download Game File"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {g.launchUrl && (
                      <a
                        href={g.launchUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block p-1.5 rounded-lg bg-cyan-400/10 text-cyan-400 hover:bg-cyan-400/20 transition-colors"
                        title="Launch Game URL"
                      >
                        <Rocket className="w-3.5 h-3.5" />
                      </a>
                    )}
                    <button
                      onClick={() => handleToggleFeature(g)}
                      className={`p-1.5 rounded-lg transition-all ${
                        g.featured
                          ? 'bg-amber-400/20 text-amber-400 border border-amber-400/40 shadow-[0_0_12px_rgba(251,191,36,0.3)]'
                          : 'bg-white/5 hover:bg-white/10 text-white/50 hover:text-amber-400'
                      }`}
                      title={g.featured ? 'Active Hero Spotlight (Click to unset)' : 'Set as Hero Banner Spotlight'}
                    >
                      <Sparkles className={`w-3.5 h-3.5 ${g.featured ? 'fill-amber-400' : ''}`} />
                    </button>
                    <button
                      onClick={() => handleOpenEdit(g)}
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white"
                      title="Edit"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(g._id)}
                      className="p-1.5 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              )))}
            </tbody>
          </table>
        </div>
      </div>
        </>
      )}

      {/* Modal */}
      <GlassModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingGame ? `Edit Game: ${editingGame.title}` : 'Add New Game'}
        fullScreen
      >
        <form onSubmit={handleSave} className="space-y-4">
          {/* Game Title with 1-Click Steam Store Fetch */}
          <div className="p-3.5 rounded-2xl bg-gradient-to-r from-[#171a21] via-[#1b2838] to-[#22384e] border border-[#66C0F4]/40 shadow-[0_0_20px_rgba(102,192,244,0.15)] space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-white flex items-center gap-2">
                <svg className="w-4 h-4 fill-current text-[#66C0F4]" viewBox="0 0 24 24">
                  <path d="M11.979 0C5.678 0 .511 4.86.022 11.037l6.432 2.658c.545-.371 1.203-.59 1.912-.59.063 0 .125.004.188.008l2.861-4.142V8.93c0-2.485 2.023-4.508 4.508-4.508 2.485 0 4.508 2.023 4.508 4.508s-2.023 4.508-4.508 4.508c-.021 0-.041 0-.062-.001l-4.085 2.872c0 .048.005.096.005.144 0 1.867-1.518 3.385-3.385 3.385-1.535 0-2.83-1.025-3.238-2.433L.43 15.38C1.83 20.378 6.486 24 11.979 24c6.627 0 12-5.373 12-12S18.606 0 11.979 0zm-3.597 18.053c0 .24-.047.47-.132.68l-2.062-.853c.15-.558.55-1.01 1.077-1.229.412.394.673.942.673 1.55l.444-.148zm7.541-9.123c-1.464 0-2.652-1.188-2.652-2.652s1.188-2.652 2.652-2.652 2.652 1.188 2.652 2.652-1.188 2.652-2.652 2.652zm-1.856 0c0-1.023.833-1.856 1.856-1.856s1.856.833 1.856 1.856-.833 1.856-1.856 1.856-1.856-.833-1.856-1.856z"/>
                </svg>
                <span>Game Title / Steam Store URL</span>
              </label>
              <button
                type="button"
                onClick={() => handleAutofill()}
                disabled={autofillLoading || !formData.title.trim()}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#66C0F4] hover:bg-[#7dd3fc] text-[#0f172a] font-black text-xs shadow-[0_0_15px_rgba(102,192,244,0.35)] transition-all active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                title="Fetch complete metadata, cover capsule, 1080p banner, system specs, and Steam link"
              >
                {autofillLoading ? (
                  <>
                    <span className="w-3.5 h-3.5 rounded-full border-2 border-slate-900 border-t-transparent animate-spin" />
                    <span>Fetching Steam Data...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5 text-slate-900 fill-current" />
                    <span>Fetch Steam Data</span>
                  </>
                )}
              </button>
            </div>
            <div className="relative">
              <input
                type="text"
                required
                placeholder="Enter game title (e.g. Witcher 3, Cyberpunk 2077, Elden Ring, GTA V) or Steam URL..."
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAutofill(e.target.value);
                  }
                }}
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/10 text-xs text-white placeholder-white/40 focus:outline-none focus:border-[#66C0F4] focus:ring-1 focus:ring-[#66C0F4] transition-all"
              />
            </div>
            <p className="text-[10px] text-white/60 flex items-center gap-1.5">
              <span>💡 Tip: Enter any game name or paste a Steam Store URL to instantly auto-fill all Steam data.</span>
            </p>
            {autofillStatus && (
              <p className="text-[11px] font-bold text-emerald-400 mt-1 flex items-center gap-1.5 animate-fade-in">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                <span>{autofillStatus}</span>
              </p>
            )}
          </div>

          {/* Visual Artwork & Banner Live Preview Card */}
          {(formData.thumbnail || formData.banner) && (
            <div className="flex items-center gap-3 p-2.5 rounded-2xl bg-white/[0.02] border border-white/[0.08] shadow-inner">
              {formData.thumbnail && (
                <img
                  src={formData.thumbnail}
                  alt="Game Cover preview"
                  className="w-11 h-16 object-contain rounded-xl border border-white/10 bg-black/40 shadow-sm flex-shrink-0"
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
              )}
              {formData.banner && (
                <div className="relative w-28 h-16 rounded-xl overflow-hidden border border-white/10 bg-black/40 flex-shrink-0">
                  <img
                    src={formData.banner}
                    alt="Game Banner preview"
                    className="w-full h-full object-cover"
                    onError={(e) => { e.target.style.display = 'none'; }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-1">
                    <span className="text-[9px] text-white/70 font-mono">1080p Art</span>
                  </div>
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-[#22D3EE]/20 text-[#22D3EE] border border-[#22D3EE]/30 uppercase">
                    {formData.genre || 'Action'}
                  </span>
                  <span className="text-[10px] font-bold text-amber-400">
                    ★ {formData.rating || 9.0}
                  </span>
                </div>
                <p className="text-xs font-semibold text-white truncate mt-0.5">
                  {formData.title || 'Live Game Preview'}
                </p>
                <p className="text-[10px] text-white/50 truncate">
                  {formData.platform || 'Web, PC'}
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1">Category / Genre</label>
              <input
                type="text"
                value={formData.genre}
                onChange={(e) => setFormData({ ...formData, genre: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#22D3EE] focus:bg-white/[0.07] transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1">Platforms (comma separated)</label>
              <input
                type="text"
                value={formData.platform}
                onChange={(e) => setFormData({ ...formData, platform: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#22D3EE] focus:bg-white/[0.07] transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1">Rating</label>
              <input
                type="number"
                step="0.1"
                value={formData.rating}
                onChange={(e) => setFormData({ ...formData, rating: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#22D3EE] focus:bg-white/[0.07] transition-all"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1">Thumbnail Cover URL</label>
              <input
                type="url"
                required
                value={formData.thumbnail}
                onChange={(e) => setFormData({ ...formData, thumbnail: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#22D3EE] focus:bg-white/[0.07] transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1">Banner Artwork URL</label>
              <input
                type="url"
                required
                value={formData.banner}
                onChange={(e) => setFormData({ ...formData, banner: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#22D3EE] focus:bg-white/[0.07] transition-all"
              />
            </div>
          </div>

          {/* Game Trailer Link */}
          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Film className="w-3.5 h-3.5 text-[#22D3EE]" />
                <span>Game Trailer Video Link (YouTube / MP4)</span>
              </span>
              <span className="text-[10px] text-white/60 font-mono">Supports YouTube & MP4</span>
            </label>
            <input
              type="url"
              placeholder="https://www.youtube.com/watch?v=... or direct MP4 trailer link"
              value={formData.trailerUrl || ''}
              onChange={(e) => setFormData({ ...formData, trailerUrl: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#22D3EE] focus:bg-white/[0.07] transition-all font-mono"
            />
          </div>

          {/* Steam Store / App Link */}
          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Gamepad2 className="w-3.5 h-3.5 text-[#66C0F4]" />
                <span>Steam Store / App Link</span>
              </span>
              <span className="text-[10px] text-[#66C0F4]/80 font-mono">Steam Page</span>
            </label>
            <input
              type="url"
              placeholder="https://store.steampowered.com/app/292030 or steam://store/..."
              value={formData.steamUrl || ''}
              onChange={(e) => setFormData({ ...formData, steamUrl: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-[#66C0F4]/30 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#66C0F4] focus:bg-white/[0.07] transition-all font-mono"
            />
            <p className="text-[10px] text-white/60 mt-1">
              Opens the official Steam store page or app when users click the "Steam" button on the game details page.
            </p>
          </div>

          {/* Game Download Link (Important) */}
          <div className="p-3.5 rounded-2xl bg-[#39FF88]/[0.06] border border-[#39FF88]/30 space-y-1.5 shadow-[0_0_20px_rgba(57,255,136,0.06)]">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-white flex items-center gap-2">
                <Download className="w-4 h-4 text-[#39FF88]" />
                <span>Game Download Link</span>
              </label>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#39FF88]/20 text-[#39FF88] border border-[#39FF88]/40">
                Important
              </span>
            </div>
            <p className="text-[11px] text-white/50">
              Direct download link (PC Installer, Steam, ZIP, APK, ROM, or setup package) provided to players for 1-click download.
            </p>
            <input
              type="text"
              placeholder="https://example.com/game-setup.exe, Google Drive, or magnet:?xt=..."
              value={formData.downloadUrl || ''}
              onChange={(e) => setFormData({ ...formData, downloadUrl: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-[#39FF88]/40 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#39FF88] focus:ring-1 focus:ring-[#39FF88] transition-all font-mono"
            />
          </div>

          {/* Launch Now Link Option */}
          <div className="p-3.5 rounded-2xl bg-[#22D3EE]/[0.06] border border-[#22D3EE]/30 space-y-1.5 shadow-[0_0_20px_rgba(34,211,238,0.06)]">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-white flex items-center gap-2">
                <Rocket className="w-4 h-4 text-[#22D3EE]" />
                <span>Launch Now Link (Direct Web Play / Cloud Gaming Portal)</span>
              </label>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#22D3EE]/20 text-[#22D3EE] border border-[#22D3EE]/40">
                Play Online
              </span>
            </div>
            <p className="text-[11px] text-white/50">
              Direct browser play URL, WebGL, itch.io, cloud gaming, or external web portal triggered by the "Launch Now" button.
            </p>
            <input
              type="url"
              placeholder="https://play.game-site.com or external playable URL"
              value={formData.launchUrl || ''}
              onChange={(e) => setFormData({ ...formData, launchUrl: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-[#22D3EE]/40 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#22D3EE] focus:ring-1 focus:ring-[#22D3EE] transition-all font-mono"
            />
          </div>

          {/* Execution Mode & Engine */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1">Execution Mode</label>
              <select
                value={formData.isEmbedded ? 'embedded' : 'external'}
                onChange={(e) => setFormData({ ...formData, isEmbedded: e.target.value === 'embedded' })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#22D3EE] focus:bg-white/[0.07] transition-all"
              >
                <option value="embedded">Browser Playable (Embedded VIBE Engine)</option>
                <option value="external">External Web / Cloud Launcher (Uses Launch Now Link)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1">
                {formData.isEmbedded ? 'Select Browser Game Engine' : 'Launcher Integration'}
              </label>
              {formData.isEmbedded ? (
                <select
                  value={formData.gameType}
                  onChange={(e) => setFormData({ ...formData, gameType: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#22D3EE] focus:bg-white/[0.07] transition-all"
                >
                  <option value="playable_2048">Cyber 2048 (Glass Slide Engine)</option>
                  <option value="playable_space_shooter">AeroStrike Space Defender (Canvas Combat)</option>
                </select>
              ) : (
                <div className="px-3.5 py-2.5 rounded-xl bg-white/[0.02] border border-white/10 text-xs text-white/60 flex items-center gap-2">
                  <ExternalLink className="w-3.5 h-3.5 text-[#22D3EE]" />
                  <span>Will open Launch Now Link above</span>
                </div>
              )}
            </div>
          </div>

          {/* Screenshots & Media Gallery Manager (User Request 5) */}
          <div className="p-3.5 rounded-2xl bg-white/[0.02] border border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-white flex items-center gap-1.5">
                <Camera className="w-3.5 h-3.5 text-[#22D3EE]" />
                <span>Screenshots & Media Gallery</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-white/60 font-mono">
                  {formData.screenshots?.length || 0} stills
                </span>
              </label>
              {formData.trailerUrl && (
                <button
                  type="button"
                  onClick={handleExtractTrailerStills}
                  className="px-2.5 py-1 rounded-lg bg-amber-400/10 hover:bg-amber-400/20 text-amber-400 text-[10px] font-bold flex items-center gap-1 transition-colors border border-amber-400/30"
                  title="Extract stills from YouTube trailer"
                >
                  <Wand2 className="w-3 h-3" />
                  <span>Auto-extract Trailer Stills</span>
                </button>
              )}
            </div>
            <p className="text-[11px] text-white/50">
              Official screenshots, in-game previews, and gameplay captures displayed on the game details page.
            </p>

            {/* Screenshots Thumbnails Strip */}
            {formData.screenshots?.length > 0 ? (
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2 max-h-48 overflow-y-auto p-1 bg-black/40 rounded-xl border border-white/5">
                {formData.screenshots.map((url, idx) => (
                  <div key={idx} className="relative group/shot aspect-video rounded-lg overflow-hidden border border-white/10 bg-black">
                    <img src={url} alt={`Screenshot ${idx + 1}`} className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => handleRemoveScreenshot(idx)}
                      className="absolute top-1 right-1 p-1 rounded-full bg-red-600/90 text-white hover:bg-red-500 opacity-0 group-hover/shot:opacity-100 transition-opacity shadow-md"
                      title="Remove screenshot"
                    >
                      <X className="w-3 h-3" />
                    </button>
                    <span className="absolute bottom-1 left-1 text-[9px] font-mono px-1 rounded bg-black/70 text-white/70">
                      #{idx + 1}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-3 text-center rounded-xl bg-black/20 border border-dashed border-white/10 text-xs text-white/60">
                No screenshots added yet. Paste image URLs below or auto-extract from trailer.
              </div>
            )}

            {/* Add Screenshot Input */}
            <div className="flex gap-2">
              <input
                type="url"
                placeholder="Paste screenshot image URL (or comma separated URLs)..."
                value={newScreenshotUrl}
                onChange={(e) => setNewScreenshotUrl(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddScreenshot();
                  }
                }}
                className="flex-1 px-3 py-1.5 rounded-lg bg-black/40 border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#22D3EE]"
              />
              <button
                type="button"
                onClick={handleAddScreenshot}
                className="px-3 py-1.5 rounded-lg bg-[#22D3EE]/20 hover:bg-[#22D3EE]/30 text-[#22D3EE] text-xs font-bold transition-colors border border-[#22D3EE]/40 flex-shrink-0"
              >
                + Add Still
              </button>
            </div>
          </div>

          {/* System Requirements: Minimum & Recommended (User Request 6) */}
          <div className="p-3.5 rounded-2xl bg-white/[0.02] border border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-white flex items-center gap-1.5">
                <Cpu className="w-3.5 h-3.5 text-[#22D3EE]" />
                <span>System Requirements (Minimum & Recommended)</span>
              </label>
              <button
                type="button"
                onClick={() => {
                  const min = formData.systemRequirements || {};
                  setFormData({
                    ...formData,
                    recommendedRequirements: {
                      os: min.os || 'Windows 11 (64-bit)',
                      processor: min.processor ? `${min.processor} or AMD Ryzen 7 5800X / Intel Core i7-10700K` : 'Intel Core i7-10700K / AMD Ryzen 7 5800X',
                      memory: '16 GB RAM',
                      graphics: 'NVIDIA GeForce RTX 3070 (8 GB) / AMD Radeon RX 6800 XT',
                      storage: min.storage ? `${min.storage} (SSD strongly recommended)` : '85 GB SSD space'
                    }
                  });
                }}
                className="text-[10px] text-[#22D3EE] hover:underline font-semibold"
              >
                + Fill Recommended Defaults
              </button>
            </div>

            {/* MINIMUM REQUIREMENTS */}
            <div className="space-y-2 p-3 rounded-xl bg-black/40 border border-white/5">
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-400 block">
                1. Minimum Technical Specifications
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[10px] text-white/50 block mb-0.5">Operating System</label>
                  <input
                    type="text"
                    value={formData.systemRequirements?.os || ''}
                    onChange={(e) => setFormData({
                      ...formData,
                      systemRequirements: { ...formData.systemRequirements, os: e.target.value }
                    })}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#22D3EE]"
                    placeholder="Windows 10 64-bit"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-white/50 block mb-0.5">Processor (CPU)</label>
                  <input
                    type="text"
                    value={formData.systemRequirements?.processor || ''}
                    onChange={(e) => setFormData({
                      ...formData,
                      systemRequirements: { ...formData.systemRequirements, processor: e.target.value }
                    })}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#22D3EE]"
                    placeholder="Intel Core i5-6600K / AMD Ryzen 5 1600"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-white/50 block mb-0.5">Memory (RAM)</label>
                  <input
                    type="text"
                    value={formData.systemRequirements?.memory || ''}
                    onChange={(e) => setFormData({
                      ...formData,
                      systemRequirements: { ...formData.systemRequirements, memory: e.target.value }
                    })}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#22D3EE]"
                    placeholder="8 GB RAM"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-white/50 block mb-0.5">Graphics (GPU)</label>
                  <input
                    type="text"
                    value={formData.systemRequirements?.graphics || ''}
                    onChange={(e) => setFormData({
                      ...formData,
                      systemRequirements: { ...formData.systemRequirements, graphics: e.target.value }
                    })}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#22D3EE]"
                    placeholder="GTX 1060 (3GB) / RX 580 (4GB)"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-[10px] text-white/50 block mb-0.5">Storage Space</label>
                  <input
                    type="text"
                    value={formData.systemRequirements?.storage || ''}
                    onChange={(e) => setFormData({
                      ...formData,
                      systemRequirements: { ...formData.systemRequirements, storage: e.target.value }
                    })}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#22D3EE]"
                    placeholder="60 GB available space"
                  />
                </div>
              </div>
            </div>

            {/* RECOMMENDED REQUIREMENTS */}
            <div className="space-y-2 p-3 rounded-xl bg-black/40 border border-[#22D3EE]/20">
              <span className="text-[10px] font-black uppercase tracking-wider text-[#22D3EE] block">
                2. Recommended Technical Specifications (High Performance)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="text-[10px] text-white/50 block mb-0.5">Recommended OS</label>
                  <input
                    type="text"
                    value={formData.recommendedRequirements?.os || ''}
                    onChange={(e) => setFormData({
                      ...formData,
                      recommendedRequirements: { ...formData.recommendedRequirements, os: e.target.value }
                    })}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#22D3EE]"
                    placeholder="Windows 11 64-bit"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-white/50 block mb-0.5">Recommended Processor (CPU)</label>
                  <input
                    type="text"
                    value={formData.recommendedRequirements?.processor || ''}
                    onChange={(e) => setFormData({
                      ...formData,
                      recommendedRequirements: { ...formData.recommendedRequirements, processor: e.target.value }
                    })}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#22D3EE]"
                    placeholder="Intel Core i7-10700K / AMD Ryzen 7 5800X"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-white/50 block mb-0.5">Recommended Memory (RAM)</label>
                  <input
                    type="text"
                    value={formData.recommendedRequirements?.memory || ''}
                    onChange={(e) => setFormData({
                      ...formData,
                      recommendedRequirements: { ...formData.recommendedRequirements, memory: e.target.value }
                    })}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#22D3EE]"
                    placeholder="16 GB RAM"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-white/50 block mb-0.5">Recommended Graphics (GPU)</label>
                  <input
                    type="text"
                    value={formData.recommendedRequirements?.graphics || ''}
                    onChange={(e) => setFormData({
                      ...formData,
                      recommendedRequirements: { ...formData.recommendedRequirements, graphics: e.target.value }
                    })}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#22D3EE]"
                    placeholder="NVIDIA GeForce RTX 3070 / AMD Radeon RX 6800 XT"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-[10px] text-white/50 block mb-0.5">Recommended Storage Space</label>
                  <input
                    type="text"
                    value={formData.recommendedRequirements?.storage || ''}
                    onChange={(e) => setFormData({
                      ...formData,
                      recommendedRequirements: { ...formData.recommendedRequirements, storage: e.target.value }
                    })}
                    className="w-full px-2.5 py-1.5 rounded-lg bg-black/40 border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#22D3EE]"
                    placeholder="85 GB SSD space required"
                  />
                </div>
              </div>
            </div>

            {/* Can I Run It? External Link */}
            <div className="p-3 rounded-xl bg-black/40 border border-[#22D3EE]/20 space-y-1.5">
              <label className="text-[10px] font-black uppercase tracking-wider text-[#22D3EE] block">
                Can I Run It? Link (Optional)
              </label>
              <input
                type="url"
                value={formData.canIRunItUrl || ''}
                onChange={(e) => setFormData({ ...formData, canIRunItUrl: e.target.value })}
                className="w-full px-3 py-2 rounded-lg bg-black/50 border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#22D3EE] font-mono"
                placeholder="https://www.systemrequirementslab.com/cyri/requirements/..."
              />
              <p className="text-[10px] text-white/40">
                If provided, clicking &quot;Can I Run It?&quot; opens this link; otherwise it opens the built-in PC benchmark test.
              </p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1">Description</label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#22D3EE] focus:bg-white/[0.07] transition-all"
            />
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-1">
            <label className="flex items-center gap-2 cursor-pointer text-xs text-white">
              <input
                type="checkbox"
                checked={formData.isPublished}
                onChange={(e) => setFormData({ ...formData, isPublished: e.target.checked })}
                className="rounded border-white/20 bg-black text-[#39FF88]"
              />
              <span>Published Immediately</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer text-xs text-amber-400 font-bold bg-amber-400/10 px-3 py-1.5 rounded-xl border border-amber-400/30">
              <input
                type="checkbox"
                checked={formData.featured}
                onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                className="rounded border-amber-400/40 bg-black text-amber-400"
              />
              <Sparkles className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              <span>Featured Game Spotlight (Hero Banner on Games Page)</span>
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-3">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-white/10 text-xs font-semibold text-white"
            >
              Cancel
            </button>
            <GlassButton type="submit" loading={actionLoading} size="sm">
              Save Game
            </GlassButton>
          </div>
        </form>
      </GlassModal>
    </div>
  );
};

export default AdminGames;
