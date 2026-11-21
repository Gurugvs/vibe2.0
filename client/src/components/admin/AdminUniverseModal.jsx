import React, { useState, useEffect } from 'react';
import {
  X,
  Plus,
  Edit,
  Trash2,
  Check,
  Eye,
  EyeOff,
  Sparkles,
  Zap,
  Image as ImageIcon,
  Palette,
  Layers,
  RotateCcw
} from 'lucide-react';
import API from '../../services/api';

const PRESET_LOGOS = [
  { label: 'Marvel Studios', url: '/logos/marvel-studios.svg' },
  { label: 'DC Studios', url: '/logos/dc-studios.svg' },
  { label: 'Custom URL', url: '' }
];

const PRESET_BACKDROPS = [
  { label: 'Marvel Red Glow', url: 'https://images.unsplash.com/photo-1635805737707-575885ab0820?auto=format&fit=crop&w=1920&q=80' },
  { label: 'DC Gotham Blue', url: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1920&q=80' },
  { label: 'Cosmic Galaxy', url: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=1920&q=80' },
  { label: 'Cyberpunk Neon', url: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1920&q=80' }
];

const AdminUniverseModal = ({ isOpen, onClose, onUpdated }) => {
  const [universes, setUniverses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [viewMode, setViewMode] = useState('list'); // 'list' | 'form'
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    title: '',
    badge: 'STUDIOS',
    subtitle: '',
    logoUrl: '',
    backdropUrl: '',
    brandColor: '#E62429',
    accentColor: '#EF4444',
    filterKey: '',
    order: 0,
    isActive: true,
    tags: ''
  });

  useEffect(() => {
    if (isOpen) {
      fetchUniverses();
      setViewMode('list');
      setEditingId(null);
      setErrorMsg('');
      setSuccessMsg('');
    }
  }, [isOpen]);

  const fetchUniverses = async () => {
    setLoading(true);
    try {
      const res = await API.get('/admin/movie-universes');
      if (res.data?.success) {
        setUniverses(res.data.data || []);
      }
    } catch (err) {
      console.warn('Failed to fetch universe bars:', err);
      // Fallback public endpoint
      try {
        const pub = await API.get('/movies/universes');
        if (pub.data?.success) setUniverses(pub.data.data || []);
      } catch (e) {
        console.error(e);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleStartAdd = () => {
    setEditingId(null);
    setFormData({
      name: '',
      title: '',
      badge: 'STUDIOS',
      subtitle: '',
      logoUrl: '/logos/marvel-studios.svg',
      backdropUrl: 'https://images.unsplash.com/photo-1635805737707-575885ab0820?auto=format&fit=crop&w=1920&q=80',
      brandColor: '#E62429',
      accentColor: '#EF4444',
      filterKey: '',
      order: universes.length + 1,
      isActive: true,
      tags: ''
    });
    setErrorMsg('');
    setSuccessMsg('');
    setViewMode('form');
  };

  const handleStartEdit = (item) => {
    setEditingId(item._id);
    setFormData({
      name: item.name || '',
      title: item.title || '',
      badge: item.badge || 'STUDIOS',
      subtitle: item.subtitle || '',
      logoUrl: item.logoUrl || '',
      backdropUrl: item.backdropUrl || '',
      brandColor: item.brandColor || '#E62429',
      accentColor: item.accentColor || '#EF4444',
      filterKey: item.filterKey || item.name || '',
      order: item.order ?? 0,
      isActive: item.isActive !== false,
      tags: Array.isArray(item.tags) ? item.tags.join(', ') : item.tags || ''
    });
    setErrorMsg('');
    setSuccessMsg('');
    setViewMode('form');
  };

  const handleToggleActive = async (item) => {
    try {
      await API.put(`/admin/movie-universes/${item._id}`, {
        isActive: !item.isActive
      });
      fetchUniverses();
      if (onUpdated) onUpdated();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to toggle status');
    }
  };

  const handleDelete = async (item) => {
    if (!window.confirm(`Are you sure you want to delete "${item.title || item.name}"?`)) return;
    try {
      await API.delete(`/admin/movie-universes/${item._id}`);
      fetchUniverses();
      if (onUpdated) onUpdated();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete universe bar');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!formData.name.trim() || !formData.title.trim()) {
      setErrorMsg('Name and Title are required.');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...formData,
        filterKey: formData.filterKey.trim() || formData.name.trim(),
        order: Number(formData.order) || 0,
        tags: typeof formData.tags === 'string' ? formData.tags.split(',').map((t) => t.trim()).filter(Boolean) : formData.tags
      };

      if (editingId) {
        await API.put(`/admin/movie-universes/${editingId}`, payload);
        setSuccessMsg(`✓ Updated "${payload.title}" successfully!`);
      } else {
        await API.post('/admin/movie-universes', payload);
        setSuccessMsg(`✓ Created new Universe bar "${payload.title}" successfully!`);
      }

      await fetchUniverses();
      if (onUpdated) onUpdated();
      setTimeout(() => {
        setViewMode('list');
        setEditingId(null);
      }, 900);
    } catch (err) {
      setErrorMsg(err.response?.data?.message || 'Failed to save universe bar');
    } finally {
      setSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-md overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-[#0F121A] border border-white/10 rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden my-auto">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 sm:p-6 border-b border-white/[0.08] bg-gradient-to-r from-[#171B25] to-[#11141C]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#EF4444]/15 border border-[#EF4444]/30 flex items-center justify-center text-[#EF4444]">
              <Zap className="w-5 h-5 fill-current" />
            </div>
            <div>
              <h3 className="font-manrope text-lg sm:text-xl font-black text-white">
                Cinematic Universe & Franchise Bars Manager
              </h3>
              <p className="text-xs text-[#A1A8B7]">
                Add, customize, and manage universe showcase cards with official logos & banners
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {viewMode === 'list' ? (
              <button
                onClick={handleStartAdd}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#EF4444] hover:bg-[#DC2626] text-white text-xs font-bold transition-all shadow-[0_0_15px_rgba(239,68,68,0.35)] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add New Bar</span>
              </button>
            ) : (
              <button
                onClick={() => setViewMode('list')}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#171B25] hover:bg-[#1C2230] text-white/80 hover:text-white border border-white/[0.08] text-xs font-semibold transition-all cursor-pointer"
              >
                <span>Back to Bars List</span>
              </button>
            )}

            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-[#171B25] hover:bg-[#1C2230] text-white/60 hover:text-white border border-white/[0.08] transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 max-h-[75vh] overflow-y-auto">
          {errorMsg && (
            <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs font-medium text-red-400">
              {errorMsg}
            </div>
          )}
          {successMsg && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs font-medium text-emerald-400">
              {successMsg}
            </div>
          )}

          {viewMode === 'list' ? (
            /* ========================================================
               1. LIST VIEW: Existing Universe Bars
               ======================================================== */
            <div className="space-y-4">
              {loading ? (
                <div className="text-center py-12 text-sm text-[#A1A8B7]">
                  Loading universe bars...
                </div>
              ) : universes.length === 0 ? (
                <div className="text-center py-12 text-[#A1A8B7]">
                  <p className="text-sm">No universe bars created yet.</p>
                  <button
                    onClick={handleStartAdd}
                    className="mt-3 px-4 py-2 rounded-xl bg-[#EF4444] text-white text-xs font-bold"
                  >
                    Create First Universe Bar
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {universes.map((item) => (
                    <div
                      key={item._id}
                      className="group relative rounded-2xl border border-white/[0.08] bg-[#141822] overflow-hidden p-4 flex flex-col justify-between hover:border-white/20 transition-all"
                    >
                      {/* Background Banner Preview */}
                      {item.backdropUrl && (
                        <div
                          className="absolute inset-0 bg-cover bg-center opacity-20 pointer-events-none"
                          style={{ backgroundImage: `url(${item.backdropUrl})` }}
                        />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0F121A] via-[#0F121A]/85 to-transparent pointer-events-none" />

                      <div className="relative z-10">
                        {/* Top Meta: Badge & Logo */}
                        <div className="flex items-center justify-between gap-3 mb-3">
                          <span
                            className="px-2.5 py-0.5 rounded text-[10px] font-black uppercase tracking-wider text-white shadow"
                            style={{ backgroundColor: item.brandColor || '#E62429' }}
                          >
                            {item.badge || 'STUDIOS'}
                          </span>

                          {item.logoUrl ? (
                            <img
                              src={item.logoUrl}
                              alt={item.title}
                              className="h-7 max-w-[120px] object-contain drop-shadow"
                            />
                          ) : (
                            <span className="text-[10px] text-white/40 italic">No Logo</span>
                          )}
                        </div>

                        {/* Title & Tagline */}
                        <h4 className="font-manrope font-black text-base text-white line-clamp-1">
                          {item.title}
                        </h4>
                        <p className="text-xs text-[#A1A8B7] line-clamp-2 mt-1">
                          {item.subtitle || 'No subtitle provided'}
                        </p>

                        <div className="flex items-center gap-3 mt-3 text-[11px] text-[#707889]">
                          <span>Filter: <strong className="text-white/80">{item.filterKey}</strong></span>
                          <span>Order: <strong className="text-white/80">#{item.order}</strong></span>
                          <span className={item.isActive ? 'text-emerald-400 font-bold' : 'text-red-400 font-bold'}>
                            {item.isActive ? 'Active' : 'Disabled'}
                          </span>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="relative z-10 flex items-center justify-end gap-2 mt-4 pt-3 border-t border-white/[0.06]">
                        <button
                          onClick={() => handleToggleActive(item)}
                          title={item.isActive ? 'Disable bar' : 'Enable bar'}
                          className={`p-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                            item.isActive
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20'
                              : 'bg-white/5 text-white/40 border-white/10 hover:bg-white/10'
                          }`}
                        >
                          {item.isActive ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          onClick={() => handleStartEdit(item)}
                          className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/80 hover:text-white border border-white/10 text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(item)}
                          className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 text-xs font-semibold transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            /* ========================================================
               2. FORM VIEW: Add / Edit Universe Bar
               ======================================================== */
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-white mb-1.5">
                    Universe Identifier / Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Marvel Studios, DC Studios, Star Wars"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#171B25] border border-white/10 text-white text-xs focus:outline-none focus:border-[#EF4444]"
                  />
                  <p className="text-[10px] text-[#707889] mt-1">
                    Matches movie <code>universe</code> field in the database.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-white mb-1.5">
                    Card Title *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Marvel Cinematic Universe"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#171B25] border border-white/10 text-white text-xs focus:outline-none focus:border-[#EF4444]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-white mb-1.5">
                    Badge Text
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. MARVEL STUDIOS"
                    value={formData.badge}
                    onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#171B25] border border-white/10 text-white text-xs focus:outline-none focus:border-[#EF4444]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-white mb-1.5">
                    Brand Color (Hex)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={formData.brandColor}
                      onChange={(e) => setFormData({ ...formData, brandColor: e.target.value })}
                      className="w-9 h-9 rounded-xl border border-white/10 bg-transparent cursor-pointer p-0.5"
                    />
                    <input
                      type="text"
                      value={formData.brandColor}
                      onChange={(e) => setFormData({ ...formData, brandColor: e.target.value })}
                      className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#171B25] border border-white/10 text-white text-xs focus:outline-none focus:border-[#EF4444]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-white mb-1.5">
                    Display Order
                  </label>
                  <input
                    type="number"
                    value={formData.order}
                    onChange={(e) => setFormData({ ...formData, order: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#171B25] border border-white/10 text-white text-xs focus:outline-none focus:border-[#EF4444]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-white mb-1.5">
                  Subtitle / Sub-franchises / Characters
                </label>
                <input
                  type="text"
                  placeholder="e.g. Avengers • Deadpool & Wolverine • X-Men • Spider-Verse"
                  value={formData.subtitle}
                  onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#171B25] border border-white/10 text-white text-xs focus:outline-none focus:border-[#EF4444]"
                />
              </div>

              {/* Logo URL with Presets */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-white">
                    Official Logo Image URL (SVG / PNG transparent)
                  </label>
                  <div className="flex items-center gap-2">
                    {PRESET_LOGOS.map((p, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => p.url && setFormData({ ...formData, logoUrl: p.url })}
                        className="text-[10px] text-[#EF4444] hover:underline cursor-pointer"
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="text"
                    placeholder="e.g. /logos/marvel-studios.svg or https://..."
                    value={formData.logoUrl}
                    onChange={(e) => setFormData({ ...formData, logoUrl: e.target.value })}
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#171B25] border border-white/10 text-white text-xs focus:outline-none focus:border-[#EF4444]"
                  />
                  {formData.logoUrl && (
                    <div className="w-16 h-10 rounded-xl bg-black/40 border border-white/10 flex items-center justify-center p-1 flex-shrink-0">
                      <img src={formData.logoUrl} alt="Preview" className="max-h-full max-w-full object-contain" />
                    </div>
                  )}
                </div>
              </div>

              {/* Backdrop Image URL with Presets */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-white">
                    Backdrop Banner Image URL (1920x1080)
                  </label>
                  <div className="flex items-center gap-2">
                    {PRESET_BACKDROPS.map((p, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setFormData({ ...formData, backdropUrl: p.url })}
                        className="text-[10px] text-[#EF4444] hover:underline cursor-pointer"
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <input
                    type="text"
                    placeholder="https://images.unsplash.com/..."
                    value={formData.backdropUrl}
                    onChange={(e) => setFormData({ ...formData, backdropUrl: e.target.value })}
                    className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#171B25] border border-white/10 text-white text-xs focus:outline-none focus:border-[#EF4444]"
                  />
                  {formData.backdropUrl && (
                    <div className="w-16 h-10 rounded-xl bg-black/40 border border-white/10 overflow-hidden flex-shrink-0">
                      <img src={formData.backdropUrl} alt="Preview" className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>
              </div>

              {/* Active Toggle */}
              <div className="flex items-center gap-3 pt-2">
                <input
                  type="checkbox"
                  id="isActiveToggle"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="w-4 h-4 rounded text-[#EF4444] bg-[#171B25] border-white/10 cursor-pointer"
                />
                <label htmlFor="isActiveToggle" className="text-xs font-semibold text-white cursor-pointer">
                  Active (Display this Universe Bar publicly on Movies page)
                </label>
              </div>

              {/* Form Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/[0.08]">
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  className="px-4 py-2.5 rounded-xl bg-[#171B25] hover:bg-[#1C2230] text-white/80 hover:text-white border border-white/10 text-xs font-semibold transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 rounded-xl bg-[#EF4444] hover:bg-[#DC2626] text-white text-xs font-bold transition-all shadow-[0_0_15px_rgba(239,68,68,0.4)] disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? 'Saving...' : editingId ? 'Update Universe Bar' : 'Create Universe Bar'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminUniverseModal;
