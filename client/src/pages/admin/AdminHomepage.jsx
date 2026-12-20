import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Sliders,
  Plus,
  Edit,
  Trash2,
  CheckCircle,
  Eye,
  EyeOff,
  Sparkles,
  ArrowUp,
  ArrowDown,
  Play,
  Info,
  ExternalLink,
  Film,
  Tv,
  Gamepad2,
  Bell,
  RefreshCw,
  Search,
  Check
} from 'lucide-react';
import API from '../../services/api';
import AdminConfirmModal, { AdminToast } from '../../components/admin/AdminConfirmModal';
import GlassModal from '../../components/common/GlassModal';
import GlassButton from '../../components/common/GlassButton';

const PRESETS = [
  {
    id: 'whats_new',
    label: "✨ What's New & Changes",
    icon: Sparkles,
    tag: "✨ WHAT'S NEW",
    title: "VIBE 2.0 UPDATE: What's New",
    subtitle: "Discover lightning-fast streaming, 1-click metadata auto-fill for movies, anime & games, and customizable keyboard shortcuts.",
    backdropUrl: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1920&q=80",
    ctaText: "Explore What's New",
    ctaLink: "/",
    secondaryText: "System Changelog",
    secondaryLink: "/admin/settings",
    videoUrl: ""
  },
  {
    id: 'movie_spotlight',
    label: "🎬 Movie Spotlight",
    icon: Film,
    tag: "CINEMATIC ODYSSEY",
    title: "INTERSTELLAR",
    subtitle: "A team of explorers travel through a wormhole in space in an attempt to ensure humanity's survival.",
    backdropUrl: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1920&q=80",
    ctaText: "Watch Movie",
    ctaLink: "/movies",
    secondaryText: "Explore Universe",
    secondaryLink: "/movies",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4"
  },
  {
    id: 'anime_premiere',
    label: "⚡ Anime Premiere",
    icon: Tv,
    tag: "CRIMSON ANIME PREMIERE",
    title: "SOLO LEVELING",
    subtitle: "In a world where hunters must battle deadly monsters, weak hunter Sung Jin-woo discovers a quest to unlock infinite power.",
    backdropUrl: "https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=1920&q=80",
    ctaText: "Watch Anime",
    ctaLink: "/anime",
    secondaryText: "Series Details",
    secondaryLink: "/anime",
    videoUrl: ""
  },
  {
    id: 'game_drop',
    label: "🎮 Game Highlight",
    icon: Gamepad2,
    tag: "INTERACTIVE HIGHLIGHT",
    title: "CYBERPUNK 2077",
    subtitle: "An open-world, action-adventure RPG set in the dark megalopolis of Night City.",
    backdropUrl: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=1920&q=80",
    ctaText: "Launch Game",
    ctaLink: "/games",
    secondaryText: "Game Specs",
    secondaryLink: "/games",
    videoUrl: ""
  },
  {
    id: 'announcement',
    label: "📢 Platform Notice",
    icon: Bell,
    tag: "PLATFORM ANNOUNCEMENT",
    title: "COMMUNITY SERVER ENHANCEMENTS",
    subtitle: "We've upgraded our global content delivery network to bring you instant buffering and crystal-clear 4K HDR playback.",
    backdropUrl: "https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=1920&q=80",
    ctaText: "Read Updates",
    ctaLink: "/",
    secondaryText: "Join Discussion",
    secondaryLink: "/profile",
    videoUrl: ""
  }
];

const AdminHomepage = () => {
  const [sections, setSections] = useState([]);
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();

  // Banner Modal
  const [isBannerModalOpen, setIsBannerModalOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState(null);
  const [bannerForm, setBannerForm] = useState({
    title: '',
    subtitle: '',
    tag: 'FEATURED PREMIERE',
    backdropUrl: '',
    posterUrl: '',
    videoUrl: '',
    ctaText: 'Watch Now',
    ctaLink: '/movies',
    secondaryText: 'More Details',
    secondaryLink: '/movies',
    sectionType: 'home',
    isActive: true,
    order: 1
  });
  const [actionLoading, setActionLoading] = useState(false);
  const [autofillLoading, setAutofillLoading] = useState(false);
  const [autofillQuery, setAutofillQuery] = useState('');
  const [autofillStatus, setAutofillStatus] = useState('');
  const [toast, setToast] = useState(null);
  const [confirmBannerId, setConfirmBannerId] = useState(null);

  const showToast = (text, type = 'success') => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 3200);
  };

  useEffect(() => {
    fetchHomepageConfig();
  }, []);

  // Handle URL creation or edit trigger (?create=true or ?edit=ID)
  useEffect(() => {
    if (searchParams.get('create') === 'true') {
      handleOpenAddBanner();
      searchParams.delete('create');
      setSearchParams(searchParams, { replace: true });
    }
    const editId = searchParams.get('edit');
    if (editId && banners.length > 0) {
      const target = banners.find(b => b._id === editId);
      if (target) {
        handleOpenEditBanner(target);
        searchParams.delete('edit');
        setSearchParams(searchParams, { replace: true });
      }
    }
  }, [searchParams, banners]);

  const fetchHomepageConfig = async () => {
    try {
      setLoading(true);
      const [secRes, banRes] = await Promise.all([
        API.get('/admin/homepage-sections'),
        API.get('/admin/banners')
      ]);
      if (secRes.data.success) setSections(secRes.data.data);
      if (banRes.data.success) {
        // Sort home banners by order
        const homeBanners = (banRes.data.data || []).sort((a, b) => (a.order || 0) - (b.order || 0));
        setBanners(homeBanners);
      }
    } catch (err) {
      console.error('[Admin Homepage Fetch Error]', err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleSection = async (section) => {
    try {
      await API.put(`/admin/homepage-sections/${section._id}`, {
        isEnabled: !section.isEnabled
      });
      fetchHomepageConfig();
    } catch (err) {
      showToast('Failed to toggle section', 'error');
    }
  };

  const handleOpenAddBanner = () => {
    setEditingBanner(null);
    setAutofillQuery('');
    setAutofillStatus('');
    setBannerForm({
      title: '',
      subtitle: '',
      tag: 'FEATURED PREMIERE',
      backdropUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1920&q=80',
      posterUrl: '',
      videoUrl: '',
      ctaText: 'Watch Movie',
      ctaLink: '/movies',
      secondaryText: 'More Details',
      secondaryLink: '/movies',
      sectionType: 'home',
      isActive: true,
      order: banners.length + 1
    });
    setIsBannerModalOpen(true);
  };

  const handleOpenEditBanner = (b) => {
    setEditingBanner(b);
    setAutofillQuery('');
    setAutofillStatus('');
    setBannerForm({
      ...b,
      videoUrl: b.videoUrl || '',
      secondaryText: b.secondaryText || 'More Details',
      secondaryLink: b.secondaryLink || b.ctaLink || '/movies',
      isActive: b.isActive !== false
    });
    setIsBannerModalOpen(true);
  };

  const handleApplyPreset = (preset) => {
    setBannerForm(prev => ({
      ...prev,
      tag: preset.tag,
      title: preset.title,
      subtitle: preset.subtitle,
      backdropUrl: preset.backdropUrl,
      ctaText: preset.ctaText,
      ctaLink: preset.ctaLink,
      secondaryText: preset.secondaryText,
      secondaryLink: preset.secondaryLink,
      videoUrl: preset.videoUrl || prev.videoUrl
    }));
    setAutofillStatus(`Applied "${preset.label}" template!`);
    setTimeout(() => setAutofillStatus(''), 3000);
  };

  // 1-Click Auto Fill from Title (uses movie, anime, or game metadata)
  const handleAutofillBanner = async () => {
    const query = (autofillQuery || bannerForm.title || '').trim();
    if (!query) {
      showToast('Please enter a title to auto-fill (e.g. Interstellar, Inception, Solo Leveling, Cyberpunk 2077)', 'error');
      return;
    }

    setAutofillLoading(true);
    setAutofillStatus('');

    try {
      // Try movie first, fallback to anime then game
      let meta = null;
      try {
        const mRes = await API.get(`/movies/autofill?title=${encodeURIComponent(query)}`);
        if (mRes.data?.success && mRes.data?.data) {
          meta = { ...mRes.data.data, categoryTag: 'CINEMATIC ODYSSEY', ctaText: 'Watch Movie', ctaLink: '/movies' };
        }
      } catch (e) {}

      if (!meta) {
        try {
          const aRes = await API.get(`/anime/autofill?title=${encodeURIComponent(query)}`);
          if (aRes.data?.success && aRes.data?.data) {
            meta = { ...aRes.data.data, categoryTag: 'ANIME SPOTLIGHT', ctaText: 'Watch Anime', ctaLink: '/anime' };
          }
        } catch (e) {}
      }

      if (!meta) {
        try {
          const gRes = await API.get(`/games/autofill?title=${encodeURIComponent(query)}`);
          if (gRes.data?.success && gRes.data?.data) {
            meta = { ...gRes.data.data, categoryTag: 'INTERACTIVE HIGHLIGHT', ctaText: 'Play Now', ctaLink: '/games' };
          }
        } catch (e) {}
      }

      if (meta) {
        setBannerForm(prev => ({
          ...prev,
          title: meta.title || prev.title,
          subtitle: meta.description || meta.synopsis || prev.subtitle,
          tag: meta.categoryTag || prev.tag,
          backdropUrl: meta.backdropUrl || meta.banner || prev.backdropUrl,
          posterUrl: meta.posterUrl || meta.thumbnail || prev.posterUrl,
          videoUrl: meta.trailerUrl || prev.videoUrl,
          ctaText: meta.ctaText || prev.ctaText,
          ctaLink: meta.ctaLink || prev.ctaLink
        }));
        setAutofillStatus(`Auto-filled metadata for "${meta.title}"!`);
        setTimeout(() => setAutofillStatus(''), 4500);
      } else {
        showToast(`Could not find details for "${query}". You can customize the fields manually.`, 'error');
      }
    } catch (err) {
      showToast('Could not auto-fill details. Please enter manually.', 'error');
    } finally {
      setAutofillLoading(false);
    }
  };

  const handleToggleBannerActive = async (b) => {
    try {
      await API.put(`/admin/banners/${b._id}`, { isActive: !b.isActive });
      showToast(`Banner ${b.isActive ? 'hidden' : 'activated'}`);
      fetchHomepageConfig();
    } catch (err) {
      showToast('Failed to update banner visibility', 'error');
    }
  };

  const handleMoveBannerOrder = async (b, direction) => {
    const currentIdx = banners.findIndex(x => x._id === b._id);
    if (currentIdx < 0) return;
    const targetIdx = direction === 'up' ? currentIdx - 1 : currentIdx + 1;
    if (targetIdx < 0 || targetIdx >= banners.length) return;

    const otherBanner = banners[targetIdx];
    try {
      await Promise.all([
        API.put(`/admin/banners/${b._id}`, { order: targetIdx + 1 }),
        API.put(`/admin/banners/${otherBanner._id}`, { order: currentIdx + 1 })
      ]);
      fetchHomepageConfig();
    } catch (err) {
      showToast('Failed to reorder banner', 'error');
    }
  };

  const handleDeleteBanner = (id) => {
    setConfirmBannerId(id);
  };

  const confirmDeleteBanner = async () => {
    if (!confirmBannerId) return;
    try {
      await API.delete(`/admin/banners/${confirmBannerId}`);
      showToast('Hero banner deleted');
      setConfirmBannerId(null);
      fetchHomepageConfig();
    } catch (err) {
      showToast('Failed to delete banner', 'error');
      setConfirmBannerId(null);
    }
  };

  const handleSaveBanner = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      if (editingBanner) {
        await API.put(`/admin/banners/${editingBanner._id}`, bannerForm);
      } else {
        await API.post('/admin/banners', bannerForm);
      }
      setIsBannerModalOpen(false);
      showToast(editingBanner ? 'Hero banner updated' : 'Hero banner created');
      fetchHomepageConfig();
    } catch (err) {
      showToast('Failed to save banner', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-10">
      <AdminToast toast={toast} />
      <AdminConfirmModal
        isOpen={!!confirmBannerId}
        title="Delete Hero Banner"
        message="Are you sure you want to delete this hero banner?"
        confirmText="Delete"
        onConfirm={confirmDeleteBanner}
        onCancel={() => setConfirmBannerId(null)}
      />
      {/* 1. HERO BANNERS MANAGEMENT ("WHAT'S NEW & CHANGES") */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#6D8F63]/25">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#39FF88]" />
              <span>Homepage Hero Banner Controls</span>
            </h2>
            <p className="text-xs text-[#94B88A]">
              Full administrative control to showcase What's New, updates, movies, anime, and announcements
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-xs font-semibold text-white/80 border border-white/10 transition-all"
              title="View Live Homepage"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Live Preview</span>
            </Link>

            <button
              onClick={handleOpenAddBanner}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#39FF88] text-black text-xs font-bold shadow-glow-emerald hover:bg-[#52ff97] transition-all active:scale-95 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Banner</span>
            </button>
          </div>
        </div>

        {/* Banners Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
          {banners.map((b, idx) => (
            <div
              key={b._id}
              className={`
                rounded-3xl border overflow-hidden bg-black/90 flex flex-col justify-between transition-all duration-200
                ${b.isActive !== false ? 'border-white/15 shadow-[0_10px_30px_rgba(0,0,0,0.8)]' : 'border-white/5 opacity-60'}
              `}
            >
              {/* Image Preview with Badges */}
              <div className="relative aspect-video w-full overflow-hidden bg-white/5 group">
                <img
                  src={b.backdropUrl}
                  alt={b.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  onError={(e) => { e.currentTarget.src = 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=1920&q=80'; }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/40" />

                {/* Tag pill */}
                <span className="absolute top-3 left-3 text-[10px] font-bold px-2.5 py-1 rounded-full bg-black/80 backdrop-blur-md text-[#FFC900] border border-[#FFC900]/40 shadow-sm uppercase tracking-wider">
                  {b.tag || "FEATURED"}
                </span>

                {/* Status indicator */}
                <span className={`absolute top-3 right-3 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider ${
                  b.isActive !== false ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' : 'bg-white/10 text-white/50 border border-white/20'
                }`}>
                  {b.isActive !== false ? 'Active Slide' : 'Disabled'}
                </span>

                {/* Slide Number / Order badge */}
                <div className="absolute bottom-2.5 left-3 text-xs font-mono font-bold text-white/80 bg-black/70 px-2 py-0.5 rounded-md border border-white/10">
                  Slide #{idx + 1}
                </div>
              </div>

              {/* Info Body */}
              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <h4 className="text-base font-black text-white tracking-tight leading-snug line-clamp-1">{b.title}</h4>
                  <p className="text-xs text-white/60 line-clamp-2 mt-1 leading-relaxed">{b.subtitle}</p>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-white/[0.08] text-[11px] text-white/50 font-mono">
                  <span className="truncate">Primary: <span className="text-[#FFC900] font-bold">{b.ctaText}</span> ({b.ctaLink})</span>
                </div>

                {/* Card Action Controls */}
                <div className="flex items-center justify-between pt-2 border-t border-white/10">
                  {/* Reorder Buttons */}
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleMoveBannerOrder(b, 'up')}
                      disabled={idx === 0}
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-white disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
                      title="Move Up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleMoveBannerOrder(b, 'down')}
                      disabled={idx === banners.length - 1}
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-white disabled:opacity-20 disabled:cursor-not-allowed transition-colors"
                      title="Move Down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Toggle Active, Edit, Delete */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleToggleBannerActive(b)}
                      className={`p-1.5 rounded-lg transition-colors ${
                        b.isActive !== false ? 'bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25' : 'bg-white/10 text-white/50 hover:bg-white/20'
                      }`}
                      title={b.isActive !== false ? 'Disable Slide' : 'Enable Slide'}
                    >
                      {b.isActive !== false ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    </button>
                    <button
                      onClick={() => handleOpenEditBanner(b)}
                      className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors"
                      title="Edit Slide Content"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteBanner(b._id)}
                      className="p-1.5 rounded-lg bg-red-500/15 text-red-400 hover:bg-red-500/25 transition-colors"
                      title="Delete Slide"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. HOMEPAGE SECTION VISIBILITY & ORDER */}
      <div className="space-y-4">
        <div className="pb-3 border-b border-[#6D8F63]/25">
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Sliders className="w-5 h-5 text-[#39FF88]" />
            <span>Homepage Section Controls</span>
          </h2>
          <p className="text-xs text-[#94B88A]">Toggle sections or update custom section headings</p>
        </div>

        <div className="rounded-2xl border border-[#6D8F63]/30 overflow-hidden bg-black divide-y divide-white/5">
          {sections.map((sec) => (
            <div key={sec._id} className="p-4 flex items-center justify-between hover:bg-white/5 transition-colors">
              <div>
                <h4 className="text-sm font-bold text-white">{sec.title}</h4>
                <p className="text-xs text-white/60 font-mono">Key: {sec.sectionKey} • Order: {sec.order}</p>
              </div>

              <div className="flex items-center gap-3">
                <span className={`text-xs font-mono font-bold ${sec.isEnabled ? 'text-[#39FF88]' : 'text-red-400'}`}>
                  {sec.isEnabled ? 'VISIBLE' : 'HIDDEN'}
                </span>
                <button
                  onClick={() => handleToggleSection(sec)}
                  className={`p-2 rounded-xl transition-colors ${
                    sec.isEnabled ? 'bg-[#39FF88]/20 text-[#39FF88]' : 'bg-red-500/20 text-red-400'
                  }`}
                  title={sec.isEnabled ? 'Hide Section' : 'Show Section'}
                >
                  {sec.isEnabled ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* EDIT / CREATE HERO BANNER MODAL (FULL CONTROL ARCHITECTURE) */}
      <GlassModal
        isOpen={isBannerModalOpen}
        onClose={() => setIsBannerModalOpen(false)}
        title={editingBanner ? `Edit Hero Banner: ${editingBanner.title}` : 'Create New Hero Banner'}
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleSaveBanner} className="space-y-5">
          {/* Quick Presets Template Selector */}
          <div className="space-y-2 p-3 rounded-2xl bg-white/[0.02] border border-white/10">
            <label className="block text-xs font-bold text-white/80 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#FFC900]" />
              <span>1-Click Templates (What's New, Spotlight, Announcements)</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {PRESETS.map((p) => {
                const Icon = p.icon;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleApplyPreset(p)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-[#FFC900]/15 hover:border-[#FFC900]/40 text-xs font-semibold text-white/80 hover:text-[#FFC900] border border-white/10 transition-all active:scale-95 cursor-pointer"
                  >
                    <Icon className="w-3.5 h-3.5 text-[#FFC900]" />
                    <span>{p.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Real-Time Live Banner Preview Screen */}
          <div className="relative w-full aspect-[21/9] sm:aspect-[2.4/1] rounded-2xl overflow-hidden border border-white/20 bg-black shadow-2xl flex items-center p-5">
            {bannerForm.backdropUrl ? (
              <img
                src={bannerForm.backdropUrl}
                alt="Preview"
                className="absolute inset-0 w-full h-full object-cover opacity-75"
                onError={(e) => { e.currentTarget.style.display = 'none'; }}
              />
            ) : null}
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-black via-black/40 to-transparent" />

            <div className="relative z-10 max-w-xl space-y-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#FFC900]/20 text-[#FFC900] border border-[#FFC900]/40 shadow-sm">
                <Sparkles className="w-3 h-3" />
                <span>{bannerForm.tag || "WHAT'S NEW"}</span>
              </span>
              <h3 className="text-xl sm:text-2xl font-black text-white leading-tight drop-shadow">
                {bannerForm.title || "Headline Title Goes Here"}
              </h3>
              <p className="text-xs text-white/80 line-clamp-2 leading-relaxed drop-shadow">
                {bannerForm.subtitle || "Describe what's new, the movie plot, or the latest features available on VIBE."}
              </p>
              <div className="flex items-center gap-2 pt-1">
                <span className="px-3.5 py-1.5 rounded-xl bg-[#FFC900] text-black font-extrabold text-xs shadow-md">
                  {bannerForm.ctaText || "Watch Now"}
                </span>
                <span className="px-3.5 py-1.5 rounded-xl bg-white/15 text-white font-bold text-xs border border-white/20">
                  {bannerForm.secondaryText || "More Details"}
                </span>
              </div>
            </div>
          </div>

          {/* 1-Click Metadata Auto Fill */}
          <div className="p-3 rounded-2xl bg-[#39FF88]/[0.05] border border-[#39FF88]/20 space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-white flex items-center gap-1.5">
                <RefreshCw className="w-3.5 h-3.5 text-[#39FF88]" />
                <span>Import / Auto-Fill from Movie, Anime, or Game Title</span>
              </label>
              <span className="text-[10px] text-white/60 font-mono">Optional Fast Fill</span>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Enter title (e.g. Interstellar, Cyberpunk 2077, Dune, Solo Leveling)..."
                value={autofillQuery}
                onChange={(e) => setAutofillQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAutofillBanner();
                  }
                }}
                className="flex-1 px-3 py-2 rounded-xl bg-black/60 border border-white/15 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#39FF88]"
              />
              <button
                type="button"
                onClick={handleAutofillBanner}
                disabled={autofillLoading}
                className="px-3.5 py-2 rounded-xl bg-[#39FF88] hover:bg-[#52ff97] text-black font-bold text-xs flex items-center gap-1.5 shadow-sm active:scale-95 disabled:opacity-50 cursor-pointer"
              >
                {autofillLoading ? (
                  <>
                    <span className="w-3 h-3 rounded-full border-2 border-black border-t-transparent animate-spin" />
                    <span>Auto-filling...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Auto Fill</span>
                  </>
                )}
              </button>
            </div>
            {autofillStatus && (
              <p className="text-[11px] font-bold text-emerald-400 mt-1 flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5" />
                <span>{autofillStatus}</span>
              </p>
            )}
          </div>

          {/* Form Inputs Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-white/80 mb-1">Headline Title</label>
              <input
                type="text"
                required
                placeholder="e.g. INTERSTELLAR, VIBE 2.0 UPDATE: What's New"
                value={bannerForm.title}
                onChange={(e) => setBannerForm({ ...bannerForm, title: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/15 text-xs text-white focus:outline-none focus:border-[#FFC900] transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-white/80 mb-1">Category / Badge Tag</label>
              <input
                type="text"
                required
                placeholder="e.g. ✨ WHAT'S NEW, CINEMATIC ODYSSEY, PREMIERE"
                value={bannerForm.tag}
                onChange={(e) => setBannerForm({ ...bannerForm, tag: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/15 text-xs text-white focus:outline-none focus:border-[#FFC900] transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/80 mb-1">
              Description / What's New & Changes
            </label>
            <textarea
              rows={3}
              required
              placeholder="Describe what's new, the storyline, changelog highlights, or release summary..."
              value={bannerForm.subtitle}
              onChange={(e) => setBannerForm({ ...bannerForm, subtitle: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/15 text-xs text-white focus:outline-none focus:border-[#FFC900] transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/80 mb-1">Cinematic Backdrop URL (1920x1080)</label>
            <input
              type="url"
              required
              placeholder="https://... (1920x1080 high-resolution artwork or screenshot)"
              value={bannerForm.backdropUrl}
              onChange={(e) => setBannerForm({ ...bannerForm, backdropUrl: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/15 text-xs text-white focus:outline-none focus:border-[#FFC900] transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/80 mb-1 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Play className="w-3.5 h-3.5 text-[#39FF88]" />
                <span>Streamable Video URL / Trailer Link (Optional)</span>
              </span>
              <span className="text-[10px] text-white/60 font-mono">MP4 stream or YouTube link to play on Watch</span>
            </label>
            <input
              type="url"
              placeholder="https://... (direct MP4 stream or YouTube trailer)"
              value={bannerForm.videoUrl || ''}
              onChange={(e) => setBannerForm({ ...bannerForm, videoUrl: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/15 text-xs text-white focus:outline-none focus:border-[#39FF88] transition-all font-mono"
            />
          </div>

          {/* Button Destination Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-3.5 rounded-2xl bg-white/[0.02] border border-white/10">
            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1">Primary CTA Button Label</label>
              <input
                type="text"
                placeholder="e.g. Watch Movie, Explore Now, See Updates"
                value={bannerForm.ctaText}
                onChange={(e) => setBannerForm({ ...bannerForm, ctaText: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-black border border-white/15 text-xs text-white focus:outline-none focus:border-[#FFC900]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1">Primary Link Destination</label>
              <input
                type="text"
                placeholder="e.g. /movies, /anime, /games, or https://..."
                value={bannerForm.ctaLink}
                onChange={(e) => setBannerForm({ ...bannerForm, ctaLink: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-black border border-white/15 text-xs text-white focus:outline-none focus:border-[#FFC900] font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1">Secondary CTA Button Label</label>
              <input
                type="text"
                placeholder="e.g. More Details, View Changelog"
                value={bannerForm.secondaryText}
                onChange={(e) => setBannerForm({ ...bannerForm, secondaryText: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-black border border-white/15 text-xs text-white focus:outline-none focus:border-[#FFC900]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1">Secondary Link Destination</label>
              <input
                type="text"
                placeholder="e.g. /movies, /admin/settings, or /profile"
                value={bannerForm.secondaryLink}
                onChange={(e) => setBannerForm({ ...bannerForm, secondaryLink: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-black border border-white/15 text-xs text-white focus:outline-none focus:border-[#FFC900] font-mono"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-1">
            <label className="flex items-center gap-2 cursor-pointer text-xs font-semibold text-white">
              <input
                type="checkbox"
                checked={bannerForm.isActive}
                onChange={(e) => setBannerForm({ ...bannerForm, isActive: e.target.checked })}
                className="rounded border-white/20 bg-black text-[#39FF88] focus:ring-0"
              />
              <span>Published & Visible in Hero Carousel</span>
            </label>

            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-white/60">Display Order:</label>
              <input
                type="number"
                min="1"
                value={bannerForm.order}
                onChange={(e) => setBannerForm({ ...bannerForm, order: parseInt(e.target.value) || 1 })}
                className="w-16 px-2.5 py-1.5 rounded-xl bg-black border border-white/15 text-xs font-mono text-white text-center focus:outline-none focus:border-[#FFC900]"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={() => setIsBannerModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-white/10 text-xs font-semibold text-white hover:bg-white/15 transition-colors"
            >
              Cancel
            </button>
            <GlassButton type="submit" loading={actionLoading} size="sm">
              Save Hero Banner
            </GlassButton>
          </div>
        </form>
      </GlassModal>
    </div>
  );
};

export default AdminHomepage;
