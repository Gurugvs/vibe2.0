import React, { useState, useEffect } from 'react';
import { Sliders, Plus, Edit, Trash2, CheckCircle, Eye, EyeOff, Sparkles } from 'lucide-react';
import API from '../../services/api';
import GlassModal from '../../components/common/GlassModal';
import GlassButton from '../../components/common/GlassButton';

const AdminHomepage = () => {
  const [sections, setSections] = useState([]);
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);

  // Banner Modal
  const [isBannerModalOpen, setIsBannerModalOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState(null);
  const [bannerForm, setBannerForm] = useState({
    title: '',
    subtitle: '',
    tag: 'FEATURED PREMIERE',
    backdropUrl: '',
    ctaText: 'Watch Now',
    ctaLink: '/movies',
    sectionType: 'home',
    order: 1
  });
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchHomepageConfig();
  }, []);

  const fetchHomepageConfig = async () => {
    try {
      setLoading(true);
      const [secRes, banRes] = await Promise.all([
        API.get('/admin/homepage-sections'),
        API.get('/admin/banners')
      ]);
      if (secRes.data.success) setSections(secRes.data.data);
      if (banRes.data.success) setBanners(banRes.data.data);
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
      alert('Failed to toggle section');
    }
  };

  const handleOpenAddBanner = () => {
    setEditingBanner(null);
    setBannerForm({
      title: '',
      subtitle: '',
      tag: 'FEATURED PREMIERE',
      backdropUrl: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=1920&q=80',
      ctaText: 'Explore Now',
      ctaLink: '/movies',
      sectionType: 'home',
      order: banners.length + 1
    });
    setIsBannerModalOpen(true);
  };

  const handleOpenEditBanner = (b) => {
    setEditingBanner(b);
    setBannerForm({ ...b });
    setIsBannerModalOpen(true);
  };

  const handleDeleteBanner = async (id) => {
    if (!window.confirm('Delete this banner?')) return;
    try {
      await API.delete(`/admin/banners/${id}`);
      fetchHomepageConfig();
    } catch (err) {
      alert('Failed to delete banner');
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
      fetchHomepageConfig();
    } catch (err) {
      alert('Failed to save banner');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-10">
      {/* 1. HERO BANNERS MANAGEMENT */}
      <div className="space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-[#6D8F63]/25">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#39FF88]" />
              <span>Hero Carousel Banners</span>
            </h2>
            <p className="text-xs text-[#6D8F63]">Configure rotating cinematic artwork and calls to action</p>
          </div>
          <button
            onClick={handleOpenAddBanner}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#39FF88] text-black text-xs font-bold shadow-glow-emerald hover:bg-[#52ff97] transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add Banner</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {banners.map((b) => (
            <div
              key={b._id}
              className="rounded-2xl border border-[#6D8F63]/30 overflow-hidden bg-black flex flex-col justify-between"
            >
              <div className="relative aspect-video w-full overflow-hidden bg-white/5">
                <img
                  src={b.backdropUrl}
                  alt={b.title}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-2 left-2 text-[10px] font-bold px-2 py-0.5 rounded-full bg-black/80 text-[#39FF88] border border-[#39FF88]/40">
                  {b.tag}
                </span>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h4 className="text-sm font-bold text-white truncate">{b.title}</h4>
                  <p className="text-xs text-white/50 line-clamp-2 mt-1">{b.subtitle}</p>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-white/5 mt-3">
                  <span className="text-[11px] font-mono text-[#39FF88]">Order #{b.order}</span>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleOpenEditBanner(b)}
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white"
                      title="Edit"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteBanner(b._id)}
                      className="p-1.5 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30"
                      title="Delete"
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
          <p className="text-xs text-[#6D8F63]">Toggle sections or update custom section headings</p>
        </div>

        <div className="rounded-2xl border border-[#6D8F63]/30 overflow-hidden bg-black divide-y divide-white/5">
          {sections.map((sec) => (
            <div key={sec._id} className="p-4 flex items-center justify-between hover:bg-white/5 transition-colors">
              <div>
                <h4 className="text-sm font-bold text-white">{sec.title}</h4>
                <p className="text-xs text-white/40 font-mono">Key: {sec.sectionKey} • Order: {sec.order}</p>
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

      {/* Banner Modal */}
      <GlassModal
        isOpen={isBannerModalOpen}
        onClose={() => setIsBannerModalOpen(false)}
        title={`${editingBanner ? 'Edit' : 'Create'} Hero Banner`}
      >
        <form onSubmit={handleSaveBanner} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1">Headline Title</label>
            <input
              type="text"
              required
              value={bannerForm.title}
              onChange={(e) => setBannerForm({ ...bannerForm, title: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-black border border-[#6D8F63]/40 text-xs text-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1">Tagline / Subtitle</label>
            <input
              type="text"
              value={bannerForm.subtitle}
              onChange={(e) => setBannerForm({ ...bannerForm, subtitle: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-black border border-[#6D8F63]/40 text-xs text-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1">Category Badge Tag</label>
              <input
                type="text"
                value={bannerForm.tag}
                onChange={(e) => setBannerForm({ ...bannerForm, tag: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-black border border-[#6D8F63]/40 text-xs text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1">Display Order</label>
              <input
                type="number"
                value={bannerForm.order}
                onChange={(e) => setBannerForm({ ...bannerForm, order: parseInt(e.target.value) })}
                className="w-full px-3.5 py-2 rounded-xl bg-black border border-[#6D8F63]/40 text-xs text-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1">Cinematic Backdrop URL (1920x1080)</label>
            <input
              type="url"
              required
              value={bannerForm.backdropUrl}
              onChange={(e) => setBannerForm({ ...bannerForm, backdropUrl: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-black border border-[#6D8F63]/40 text-xs text-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1">Primary CTA Button Label</label>
              <input
                type="text"
                value={bannerForm.ctaText}
                onChange={(e) => setBannerForm({ ...bannerForm, ctaText: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-black border border-[#6D8F63]/40 text-xs text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1">Primary Link Destination</label>
              <input
                type="text"
                value={bannerForm.ctaLink}
                onChange={(e) => setBannerForm({ ...bannerForm, ctaLink: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-black border border-[#6D8F63]/40 text-xs text-white focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-3">
            <button
              type="button"
              onClick={() => setIsBannerModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-white/10 text-xs font-semibold text-white"
            >
              Cancel
            </button>
            <GlassButton type="submit" loading={actionLoading} size="sm">
              Save Banner
            </GlassButton>
          </div>
        </form>
      </GlassModal>
    </div>
  );
};

export default AdminHomepage;
