import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Film, Tv, Gamepad2, Music, Image, FolderTree, Sparkles, TrendingUp,
  Plus, Edit2, Trash2, Eye, EyeOff, ExternalLink, RefreshCw, Search,
  CheckCircle2, Globe, Sliders, X, Layers
} from 'lucide-react';
import API from '../../services/api';
import AdminUniverseModal from '../../components/admin/AdminUniverseModal';

const SECTOR_CONFIG = {
  movies: {
    title: 'Movies Page Control',
    subtitle: 'Manage MoviesPage hero banners, featured & trending spotlights, genres, and cinematic universes.',
    accent: '#6366F1',
    icon: Film,
    livePath: '/movies',
    catalogPath: '/admin/movies',
    bannerType: 'movies',
    categoryType: 'movie',
    apiEndpoint: '/movies',
    hasUniverses: true,
    defaultCtaLink: '/movies',
  },
  anime: {
    title: 'Anime Page Control',
    subtitle: 'Manage AnimePage hero banners, featured & trending spotlights, and anime genres.',
    accent: '#F43F5E',
    icon: Tv,
    livePath: '/anime',
    catalogPath: '/admin/anime',
    bannerType: 'anime',
    categoryType: 'anime',
    apiEndpoint: '/anime',
    hasUniverses: false,
    defaultCtaLink: '/anime',
  },
  games: {
    title: 'Games Page Control',
    subtitle: 'Manage GamesPage hero banners, featured & trending spotlights, and game genres.',
    accent: '#22D3EE',
    icon: Gamepad2,
    livePath: '/games',
    catalogPath: '/admin/games',
    bannerType: 'games',
    categoryType: 'game',
    apiEndpoint: '/games',
    hasUniverses: false,
    defaultCtaLink: '/games',
  },
  music: {
    title: 'Music Page Control',
    subtitle: 'Manage MusicPage hero banners, featured & trending tracks, and music genres.',
    accent: '#A855F7',
    icon: Music,
    livePath: '/music',
    catalogPath: '/admin/music',
    bannerType: 'music',
    categoryType: 'music',
    apiEndpoint: '/music/songs',
    itemEndpoint: '/music/songs',
    hasUniverses: false,
    defaultCtaLink: '/music',
  },
};

const SectorPageControl = ({ sector = 'movies', embedded = false }) => {
  const cfg = SECTOR_CONFIG[sector] || SECTOR_CONFIG.movies;
  const SectorIcon = cfg.icon;

  const [activeTab, setActiveTab] = useState('banners');
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  // Data
  const [banners, setBanners] = useState([]);
  const [items, setItems] = useState([]);
  const [totalItems, setTotalItems] = useState(0);
  const [itemLimit, setItemLimit] = useState(100);
  const [categories, setCategories] = useState([]);
  const [universes, setUniverses] = useState([]);

  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [spotlightFilter, setSpotlightFilter] = useState('all');

  // Banner Modal
  const [bannerModalOpen, setBannerModalOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState(null);
  const [bannerForm, setBannerForm] = useState({
    title: '',
    subtitle: '',
    tag: 'FEATURED',
    backdropUrl: '',
    ctaText: 'Explore Now',
    ctaLink: cfg.defaultCtaLink,
    order: 0,
    isActive: true,
  });

  // Category Modal
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [editingCat, setEditingCat] = useState(null);
  const [catForm, setCatForm] = useState({
    name: '',
    description: '',
    order: 0,
    isActive: true,
  });

  // Universe Modal (Movies only)
  const [universeModalOpen, setUniverseModalOpen] = useState(false);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  };

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const itemParams = new URLSearchParams({ limit: String(itemLimit), all: 'true' });
      if (searchQuery.trim()) itemParams.append('search', searchQuery.trim());

      const requests = [
        API.get('/admin/banners'),
        API.get(`${cfg.apiEndpoint}?${itemParams.toString()}`),
        API.get('/admin/categories'),
      ];
      if (cfg.hasUniverses) {
        requests.push(API.get('/admin/movie-universes').catch(() => ({ data: { data: [] } })));
      }

      const [bannersRes, itemsRes, catsRes, uniRes] = await Promise.all(requests);

      const allBanners = bannersRes.data?.data || [];
      setBanners(allBanners.filter((b) => b.sectionType === cfg.bannerType));

      const rawItems = itemsRes.data?.data || itemsRes.data?.movies || itemsRes.data?.songs || [];
      const list = Array.isArray(rawItems) ? rawItems : [];
      setItems(list);
      setTotalItems(itemsRes.data?.total ?? list.length);

      const allCats = catsRes.data?.data || [];
      setCategories(allCats.filter((c) => c.type === cfg.categoryType));

      if (cfg.hasUniverses && uniRes) {
        setUniverses(uniRes.data?.data || []);
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to load page controls', 'error');
    } finally {
      setLoading(false);
    }
  }, [cfg.apiEndpoint, cfg.bannerType, cfg.categoryType, cfg.hasUniverses, itemLimit, searchQuery]);

  useEffect(() => {
    setActiveTab('banners');
    setSearchQuery('');
    setSpotlightFilter('all');
    fetchAll();
  }, [fetchAll]);

  // Banner CRUD
  const openCreateBanner = () => {
    setEditingBanner(null);
    setBannerForm({
      title: '',
      subtitle: '',
      tag: 'FEATURED',
      backdropUrl: '',
      ctaText: 'Explore Now',
      ctaLink: cfg.defaultCtaLink,
      order: banners.length,
      isActive: true,
    });
    setBannerModalOpen(true);
  };

  const openEditBanner = (b) => {
    setEditingBanner(b);
    setBannerForm({
      title: b.title || '',
      subtitle: b.subtitle || '',
      tag: b.tag || 'FEATURED',
      backdropUrl: b.backdropUrl || '',
      ctaText: b.ctaText || 'Explore Now',
      ctaLink: b.ctaLink || cfg.defaultCtaLink,
      order: b.order ?? 0,
      isActive: b.isActive !== false,
    });
    setBannerModalOpen(true);
  };

  const saveBanner = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...bannerForm, sectionType: cfg.bannerType };
      if (editingBanner) {
        await API.put(`/admin/banners/${editingBanner._id}`, payload);
        showToast('Banner updated');
      } else {
        await API.post('/admin/banners', payload);
        showToast('Banner created');
      }
      setBannerModalOpen(false);
      fetchAll();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save banner', 'error');
    }
  };

  const toggleBannerActive = async (b) => {
    try {
      await API.put(`/admin/banners/${b._id}`, { isActive: !b.isActive });
      showToast(b.isActive ? 'Banner hidden' : 'Banner activated');
      fetchAll();
    } catch (err) {
      showToast('Failed to toggle banner', 'error');
    }
  };

  const deleteBanner = async (id) => {
    try {
      await API.delete(`/admin/banners/${id}`);
      showToast('Banner deleted');
      fetchAll();
    } catch (err) {
      showToast('Failed to delete banner', 'error');
    }
  };

  // Item Spotlight Toggles (Featured / Trending / Published)
  const toggleItemFlag = async (item, field) => {
    try {
      const nextVal = !item[field];
      await API.put(`${cfg.apiEndpoint}/${item._id}`, { [field]: nextVal });
      setItems((prev) => prev.map((it) => (it._id === item._id ? { ...it, [field]: nextVal } : it)));
      showToast(`Updated "${item.title}"`);
    } catch (err) {
      showToast(err.response?.data?.message || `Failed to update ${field}`, 'error');
    }
  };

  // Category CRUD
  const openCreateCat = () => {
    setEditingCat(null);
    setCatForm({ name: '', description: '', order: categories.length, isActive: true });
    setCatModalOpen(true);
  };

  const openEditCat = (c) => {
    setEditingCat(c);
    setCatForm({
      name: c.name || '',
      description: c.description || '',
      order: c.order ?? 0,
      isActive: c.isActive !== false,
    });
    setCatModalOpen(true);
  };

  const saveCat = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...catForm, type: cfg.categoryType };
      if (editingCat) {
        await API.put(`/admin/categories/${editingCat._id}`, payload);
        showToast('Genre updated');
      } else {
        await API.post('/admin/categories', payload);
        showToast('Genre added');
      }
      setCatModalOpen(false);
      fetchAll();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save genre', 'error');
    }
  };

  const toggleCatActive = async (c) => {
    try {
      await API.put(`/admin/categories/${c._id}`, { isActive: !c.isActive });
      showToast(c.isActive ? 'Genre hidden' : 'Genre activated');
      fetchAll();
    } catch (err) {
      showToast('Failed to toggle genre', 'error');
    }
  };

  const deleteCat = async (id) => {
    try {
      await API.delete(`/admin/categories/${id}`);
      showToast('Genre deleted');
      fetchAll();
    } catch (err) {
      showToast('Failed to delete genre', 'error');
    }
  };

  const filteredItems = items.filter((it) => {
    const matchesSearch = !searchQuery.trim() ||
      (it.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (it.artist || it.studio || '').toLowerCase().includes(searchQuery.toLowerCase());
    if (!matchesSearch) return false;
    if (spotlightFilter === 'featured') return !!it.featured;
    if (spotlightFilter === 'trending') return !!it.trending;
    if (spotlightFilter === 'hidden') return it.isPublished === false;
    return true;
  });

  const activeBannerCount = banners.filter((b) => b.isActive !== false).length;
  const featuredCount = items.filter((i) => i.featured).length;
  const trendingCount = items.filter((i) => i.trending).length;
  const activeGenreCount = categories.filter((c) => c.isActive !== false).length;

  return (
    <div className="space-y-6 pb-20">
      {/* Toast */}
      {toast && (
        <div
          className={`fixed top-5 right-5 z-50 px-4 py-2.5 rounded-xl text-xs font-bold shadow-2xl border backdrop-blur-xl ${
            toast.type === 'error'
              ? 'bg-red-950/90 border-red-500/40 text-red-200'
              : 'bg-black/90 border-white/20 text-white'
          }`}
        >
          {toast.msg}
        </div>
      )}

      {/* Header */}
      {!embedded && (
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-white/10">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <div
                className="p-2 rounded-xl border"
                style={{ backgroundColor: `${cfg.accent}20`, borderColor: `${cfg.accent}45`, color: cfg.accent }}
              >
                <SectorIcon className="w-5 h-5" />
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-white">{cfg.title}</h1>
            </div>
            <p className="text-xs text-white/60">{cfg.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={fetchAll}
              className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-white/80 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>

            <Link
              to={cfg.catalogPath}
              className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-white flex items-center gap-1.5 transition-colors"
            >
              <Sliders className="w-3.5 h-3.5" style={{ color: cfg.accent }} />
              <span>Catalog Manager</span>
            </Link>

            <Link
              to={cfg.livePath}
              target="_blank"
              rel="noopener noreferrer"
              style={{ backgroundColor: cfg.accent }}
              className="px-4 py-2 rounded-xl text-[#08090B] text-xs font-extrabold flex items-center gap-1.5 hover:brightness-110 transition-all shadow-lg"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>View Live Page</span>
            </Link>
          </div>
        </div>
      )}

      {/* Summary Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Active Hero Banners', value: `${activeBannerCount} / ${banners.length}`, icon: Image },
          { label: 'Featured Spotlight', value: featuredCount, icon: Sparkles },
          { label: 'Trending Items', value: trendingCount, icon: TrendingUp },
          { label: 'Active Genres', value: `${activeGenreCount} / ${categories.length}`, icon: FolderTree },
        ].map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center justify-between">
              <div>
                <p className="text-[11px] font-mono uppercase tracking-wider text-white/60">{stat.label}</p>
                <p className="text-xl font-black text-white mt-1">{stat.value}</p>
              </div>
              <Icon className="w-5 h-5 opacity-80" style={{ color: cfg.accent }} />
            </div>
          );
        })}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-white/10 pb-3">
        {[
          { id: 'banners', label: `Hero Banners (${banners.length})`, icon: Image },
          { id: 'spotlight', label: `Featured & Trending (${items.length})`, icon: Sparkles },
          { id: 'genres', label: `Genres & Categories (${categories.length})`, icon: FolderTree },
          ...(cfg.hasUniverses ? [{ id: 'universes', label: `Cinematic Universes (${universes.length})`, icon: Globe }] : []),
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              style={active ? { backgroundColor: `${cfg.accent}22`, borderColor: `${cfg.accent}60`, color: '#FFFFFF' } : undefined}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border flex items-center gap-2 transition-all cursor-pointer ${
                active ? '' : 'bg-white/[0.03] border-white/10 text-white/60 hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" style={active ? { color: cfg.accent } : undefined} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: HERO BANNERS */}
      {activeTab === 'banners' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-white/60">Control the hero banner slides displayed at the top of {cfg.livePath}.</p>
            <button
              type="button"
              onClick={openCreateBanner}
              style={{ backgroundColor: cfg.accent }}
              className="px-3.5 py-2 rounded-xl text-[#08090B] text-xs font-extrabold flex items-center gap-1.5 hover:brightness-110 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Hero Banner</span>
            </button>
          </div>

          {banners.length === 0 ? (
            <div className="p-10 rounded-2xl bg-white/[0.02] border border-dashed border-white/15 text-center space-y-2">
              <Image className="w-8 h-8 mx-auto text-white/40" />
              <p className="text-sm font-semibold text-white">No custom hero banners for {cfg.livePath}</p>
              <p className="text-xs text-white/60">Add a banner to customize the hero showcase on the public page.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {banners.map((b) => (
                <div key={b._id} className="rounded-2xl overflow-hidden bg-white/[0.03] border border-white/10 flex flex-col">
                  <div className="relative h-40 bg-black/60 overflow-hidden">
                    {b.backdropUrl ? (
                      <img src={b.backdropUrl} alt={b.title} referrerPolicy="no-referrer" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-white/40 text-xs">No Backdrop</div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
                    <div className="absolute top-3 left-3 flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-black/70 border border-white/20 text-white">
                        Order #{b.order ?? 0}
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${b.isActive !== false ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-white/10 text-white/60'}`}>
                        {b.isActive !== false ? 'ACTIVE' : 'HIDDEN'}
                      </span>
                    </div>
                    <div className="absolute bottom-3 left-3 right-3">
                      <h3 className="text-sm font-bold text-white truncate">{b.title}</h3>
                      <p className="text-xs text-white/70 truncate">{b.subtitle}</p>
                    </div>
                  </div>
                  <div className="p-3 flex items-center justify-between gap-2 border-t border-white/10">
                    <span className="text-[11px] font-mono text-white/60 truncate">{b.ctaText || 'CTA'} → {b.ctaLink || cfg.livePath}</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleBannerActive(b)}
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/80 cursor-pointer"
                        title={b.isActive !== false ? 'Hide banner' : 'Activate banner'}
                      >
                        {b.isActive !== false ? <Eye className="w-3.5 h-3.5 text-emerald-400" /> : <EyeOff className="w-3.5 h-3.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditBanner(b)}
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/80 cursor-pointer"
                        title="Edit banner"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteBanner(b._id)}
                        className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 cursor-pointer"
                        title="Delete banner"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: FEATURED & TRENDING SPOTLIGHT */}
      {activeTab === 'spotlight' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="w-4 h-4 text-white/50 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search title..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-white/30"
              />
            </div>

            <div className="flex items-center gap-1.5">
              {[
                { id: 'all', label: 'All' },
                { id: 'featured', label: 'Featured' },
                { id: 'trending', label: 'Trending' },
                { id: 'hidden', label: 'Unpublished' },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setSpotlightFilter(f.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                    spotlightFilter === f.id
                      ? 'bg-white/15 border-white/30 text-white'
                      : 'bg-white/[0.03] border-white/10 text-white/60 hover:text-white'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 overflow-hidden bg-black/50">
            <table className="w-full text-left text-xs">
              <thead className="bg-white/[0.04] border-b border-white/10 text-white/60 uppercase font-mono text-[10px]">
                <tr>
                  <th className="py-3 px-4">Title</th>
                  <th className="py-3 px-4 text-center">Published</th>
                  <th className="py-3 px-4 text-center">Featured</th>
                  <th className="py-3 px-4 text-center">Trending</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredItems.map((item) => (
                  <tr key={item._id} className="hover:bg-white/[0.02]">
                    <td className="py-2.5 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={item.posterUrl || item.coverUrl || item.thumbnail}
                          alt={item.title}
                          referrerPolicy="no-referrer"
                          className="w-9 h-12 rounded-lg object-cover bg-white/5 flex-shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="font-bold text-white truncate max-w-xs">{item.title}</p>
                          <p className="text-[11px] text-white/60 truncate">
                            {item.artist || item.studio || item.releaseYear || 'Catalog Item'}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-2.5 px-4 text-center">
                      <button
                        type="button"
                        onClick={() => toggleItemFlag(item, 'isPublished')}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer ${
                          item.isPublished !== false
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : 'bg-white/10 text-white/60'
                        }`}
                      >
                        {item.isPublished !== false ? 'LIVE' : 'HIDDEN'}
                      </button>
                    </td>
                    <td className="py-2.5 px-4 text-center">
                      <button
                        type="button"
                        onClick={() => toggleItemFlag(item, 'featured')}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer ${
                          item.featured
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                            : 'bg-white/5 text-white/60 hover:text-white'
                        }`}
                      >
                        {item.featured ? 'FEATURED' : 'Standard'}
                      </button>
                    </td>
                    <td className="py-2.5 px-4 text-center">
                      <button
                        type="button"
                        onClick={() => toggleItemFlag(item, 'trending')}
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold cursor-pointer ${
                          item.trending
                            ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                            : 'bg-white/5 text-white/60 hover:text-white'
                        }`}
                      >
                        {item.trending ? 'TRENDING' : 'Normal'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {items.length < totalItems && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => setItemLimit((prev) => prev + 100)}
                className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-white cursor-pointer"
              >
                Load More ({items.length} of {totalItems})
              </button>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: GENRES & CATEGORIES */}
      {activeTab === 'genres' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-white/60">Manage genre pills and filter bars shown on {cfg.livePath}.</p>
            <button
              type="button"
              onClick={openCreateCat}
              style={{ backgroundColor: cfg.accent }}
              className="px-3.5 py-2 rounded-xl text-[#08090B] text-xs font-extrabold flex items-center gap-1.5 hover:brightness-110 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Genre</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {categories.map((cat) => (
              <div key={cat._id} className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold text-white truncate">{cat.name}</h4>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${cat.isActive !== false ? 'bg-emerald-500/20 text-emerald-300' : 'bg-white/10 text-white/60'}`}>
                      {cat.isActive !== false ? 'Active' : 'Hidden'}
                    </span>
                  </div>
                  <p className="text-xs text-white/60 truncate mt-0.5">{cat.description || `Order #${cat.order ?? 0}`}</p>
                </div>
                <div className="flex items-center gap-1 flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleCatActive(cat)}
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/80 cursor-pointer"
                  >
                    {cat.isActive !== false ? <Eye className="w-3.5 h-3.5 text-emerald-400" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => openEditCat(cat)}
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/80 cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteCat(cat._id)}
                    className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: CINEMATIC UNIVERSES (MOVIES ONLY) */}
      {activeTab === 'universes' && cfg.hasUniverses && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-white/60">Control the Cinematic Universes bar (Marvel Studios, DC Studios, custom hubs) on /movies.</p>
            <button
              type="button"
              onClick={() => setUniverseModalOpen(true)}
              style={{ backgroundColor: cfg.accent }}
              className="px-3.5 py-2 rounded-xl text-white text-xs font-extrabold flex items-center gap-1.5 hover:brightness-110 cursor-pointer"
            >
              <Layers className="w-4 h-4" />
              <span>Manage Cinematic Universes</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {universes.map((u) => (
              <div key={u._id} className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 flex items-center gap-3">
                {u.logoUrl ? (
                  <img src={u.logoUrl} alt={u.name} referrerPolicy="no-referrer" className="w-12 h-12 rounded-xl object-contain bg-black/50 p-1.5 border border-white/10" />
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-white/5 flex items-center justify-center">
                    <Globe className="w-5 h-5 text-white/60" />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <h4 className="text-sm font-bold text-white truncate">{u.name}</h4>
                  <p className="text-xs text-white/60 truncate">{u.tagline || 'Cinematic Universe Hub'}</p>
                </div>
                <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0" />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Banner Modal */}
      {bannerModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <form onSubmit={saveBanner} className="w-full max-w-lg rounded-2xl bg-[#0B0E17] border border-white/15 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">{editingBanner ? 'Edit Hero Banner' : 'Add Hero Banner'}</h3>
              <button type="button" onClick={() => setBannerModalOpen(false)} className="text-white/60 hover:text-white"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3 text-xs">
              <input type="text" required placeholder="Banner Title" value={bannerForm.title} onChange={(e) => setBannerForm({ ...bannerForm, title: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white" />
              <input type="text" placeholder="Subtitle / Tagline" value={bannerForm.subtitle} onChange={(e) => setBannerForm({ ...bannerForm, subtitle: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white" />
              <input type="url" required placeholder="Backdrop Image URL" value={bannerForm.backdropUrl} onChange={(e) => setBannerForm({ ...bannerForm, backdropUrl: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white" />
              <div className="grid grid-cols-2 gap-2">
                <input type="text" placeholder="CTA Text" value={bannerForm.ctaText} onChange={(e) => setBannerForm({ ...bannerForm, ctaText: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white" />
                <input type="text" placeholder="CTA Link" value={bannerForm.ctaLink} onChange={(e) => setBannerForm({ ...bannerForm, ctaLink: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white" />
              </div>
              <div className="grid grid-cols-2 gap-2 items-center">
                <input type="number" placeholder="Order" value={bannerForm.order} onChange={(e) => setBannerForm({ ...bannerForm, order: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white" />
                <label className="flex items-center gap-2 text-white/80">
                  <input type="checkbox" checked={bannerForm.isActive} onChange={(e) => setBannerForm({ ...bannerForm, isActive: e.target.checked })} />
                  <span>Active on page</span>
                </label>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setBannerModalOpen(false)} className="px-4 py-2 rounded-xl bg-white/5 text-xs text-white">Cancel</button>
              <button type="submit" style={{ backgroundColor: cfg.accent }} className="px-4 py-2 rounded-xl text-xs font-extrabold text-[#08090B]">Save Banner</button>
            </div>
          </form>
        </div>
      )}

      {/* Category Modal */}
      {catModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <form onSubmit={saveCat} className="w-full max-w-md rounded-2xl bg-[#0B0E17] border border-white/15 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">{editingCat ? 'Edit Genre' : 'Add Genre'}</h3>
              <button type="button" onClick={() => setCatModalOpen(false)} className="text-white/60 hover:text-white"><X className="w-4 h-4" /></button>
            </div>
            <div className="space-y-3 text-xs">
              <input type="text" required placeholder="Genre Name" value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white" />
              <input type="text" placeholder="Short Description" value={catForm.description} onChange={(e) => setCatForm({ ...catForm, description: e.target.value })} className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white" />
              <div className="grid grid-cols-2 gap-2 items-center">
                <input type="number" placeholder="Order" value={catForm.order} onChange={(e) => setCatForm({ ...catForm, order: Number(e.target.value) })} className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white" />
                <label className="flex items-center gap-2 text-white/80">
                  <input type="checkbox" checked={catForm.isActive} onChange={(e) => setCatForm({ ...catForm, isActive: e.target.checked })} />
                  <span>Active</span>
                </label>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setCatModalOpen(false)} className="px-4 py-2 rounded-xl bg-white/5 text-xs text-white">Cancel</button>
              <button type="submit" style={{ backgroundColor: cfg.accent }} className="px-4 py-2 rounded-xl text-xs font-extrabold text-[#08090B]">Save Genre</button>
            </div>
          </form>
        </div>
      )}

      {/* Cinematic Universe Modal (Movies Only) */}
      {cfg.hasUniverses && (
        <AdminUniverseModal
          isOpen={universeModalOpen}
          onClose={() => {
            setUniverseModalOpen(false);
            fetchAll();
          }}
        />
      )}
    </div>
  );
};

export default SectorPageControl;
