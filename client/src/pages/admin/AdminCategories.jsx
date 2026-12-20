import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  FolderTree,
  Plus,
  Edit,
  Trash2,
  CheckCircle2,
  XCircle,
  Eye,
  EyeOff,
  Image as ImageIcon,
  Sparkles,
  ArrowUpDown,
  Compass,
  Palette
} from 'lucide-react';
import API from '../../services/api';
import AdminConfirmModal, { AdminToast } from '../../components/admin/AdminConfirmModal';
import GlassModal from '../../components/common/GlassModal';
import GlassButton from '../../components/common/GlassButton';

const AdminCategories = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialType = searchParams.get('type') || 'all';

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState(initialType);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    type: 'movie',
    tagline: '',
    image: '',
    color: '#D9A441',
    order: 0,
    description: '',
    isActive: true
  });
  const [actionLoading, setActionLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [confirmTarget, setConfirmTarget] = useState(null);

  const showToast = (text, type = 'success') => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 3200);
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const res = await API.get('/admin/categories');
      if (res.data.success) {
        setCategories(res.data.data);
      }
    } catch (err) {
      console.error('[Categories Fetch Error]', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAdd = () => {
    setEditingCategory(null);
    setFormData({
      name: '',
      slug: '',
      type: typeFilter === 'all' ? 'movie' : typeFilter,
      tagline: '',
      image: '',
      color: '#D9A441',
      order: categories.filter(c => c.type === (typeFilter === 'all' ? 'movie' : typeFilter)).length + 1,
      description: '',
      isActive: true
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (cat) => {
    setEditingCategory(cat);
    setFormData({
      name: cat.name || '',
      slug: cat.slug || '',
      type: cat.type || 'movie',
      tagline: cat.tagline || '',
      image: cat.image || '',
      color: cat.color || '#D9A441',
      order: cat.order ?? 0,
      description: cat.description || '',
      isActive: cat.isActive !== false
    });
    setIsModalOpen(true);
  };

  const handleDelete = (id, name) => {
    setConfirmTarget({ id, name });
  };

  const confirmDelete = async () => {
    if (!confirmTarget) return;
    try {
      await API.delete(`/admin/categories/${confirmTarget.id}`);
      showToast(`Deleted "${confirmTarget.name}"`);
      setConfirmTarget(null);
      fetchCategories();
    } catch (err) {
      showToast('Failed to delete category', 'error');
      setConfirmTarget(null);
    }
  };

  const handleToggleActive = async (cat) => {
    try {
      await API.put(`/admin/categories/${cat._id}`, {
        isActive: !cat.isActive
      });
      showToast(`${cat.name} ${cat.isActive ? 'hidden' : 'activated'}`);
      fetchCategories();
    } catch (err) {
      showToast('Failed to update status', 'error');
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const slug = formData.slug || formData.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
      const payload = {
        ...formData,
        slug,
        order: Number(formData.order) || 0
      };

      if (editingCategory) {
        await API.put(`/admin/categories/${editingCategory._id}`, payload);
      } else {
        await API.post('/admin/categories', payload);
      }
      setIsModalOpen(false);
      showToast(editingCategory ? 'Category updated' : 'Category created');
      fetchCategories();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save category', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  const filtered = categories
    .filter(c => typeFilter === 'all' || c.type === typeFilter)
    .sort((a, b) => (a.order ?? 999) - (b.order ?? 999) || a.name.localeCompare(b.name));

  return (
    <div className="space-y-6">
      <AdminToast toast={toast} />
      <AdminConfirmModal
        isOpen={!!confirmTarget}
        title="Delete Category"
        message={`Delete category "${confirmTarget?.name}"?`}
        confirmText="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setConfirmTarget(null)}
      />
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pb-4 border-b border-[#6D8F63]/25">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <FolderTree className="w-5 h-5 text-[#39FF88]" />
            <span>Categories & Genres Control ({filtered.length})</span>
          </h2>
          <p className="text-xs text-[#94B88A]">
            Curate genres, visual card artwork, taglines, and display order across all sectors
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setSearchParams(e.target.value === 'all' ? {} : { type: e.target.value });
            }}
            className="px-3.5 py-2 rounded-xl bg-black border border-[#6D8F63]/30 text-xs text-white focus:outline-none focus:border-[#39FF88]"
          >
            <option value="all">All Sectors</option>
            <option value="movie">Movies (Explore by Genre)</option>
            <option value="anime">Anime Categories</option>
            <option value="music">Music Genres</option>
            <option value="game">Game Genres</option>
          </select>

          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#39FF88] text-black text-xs font-bold shadow-glow-emerald hover:bg-[#52ff97] transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Genre / Category</span>
          </button>
        </div>
      </div>

      {/* Quick Nav Pill Filters */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        {['all', 'movie', 'anime', 'music', 'game'].map((t) => (
          <button
            key={t}
            onClick={() => {
              setTypeFilter(t);
              setSearchParams(t === 'all' ? {} : { type: t });
            }}
            className={`px-3 py-1.5 rounded-lg font-medium capitalize transition-colors ${
              typeFilter === t
                ? 'bg-[#39FF88] text-black font-bold'
                : 'bg-white/5 text-white/70 hover:bg-white/10 hover:text-white'
            }`}
          >
            {t === 'all' ? 'All' : `${t}s`} (
            {categories.filter((c) => t === 'all' || c.type === t).length})
          </button>
        ))}
      </div>

      {/* Categories Table & Visual Cards Preview */}
      <div className="liquid-glass rounded-2xl border border-[#6D8F63]/25 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-white">
            <thead className="bg-black/60 text-[#94B88A] border-b border-[#6D8F63]/20">
              <tr>
                <th className="py-3 px-4 w-12 text-center">#</th>
                <th className="py-3 px-4 w-28">Artwork</th>
                <th className="py-3 px-4">Name & Tagline</th>
                <th className="py-3 px-4">Sector</th>
                <th className="py-3 px-4">Accent</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#6D8F63]/10">
              {loading ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-white/50">
                    Loading categories...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-12 text-center text-white/50">
                    No categories found. Click &quot;Add Genre / Category&quot; to create one.
                  </td>
                </tr>
              ) : (
                filtered.map((cat) => (
                  <tr key={cat._id} className="hover:bg-white/[0.02] transition-colors">
                    {/* Display Order */}
                    <td className="py-3 px-4 text-center text-white/50 font-mono">
                      {cat.order ?? '—'}
                    </td>

                    {/* Card Artwork Thumbnail */}
                    <td className="py-3 px-4">
                      {cat.image ? (
                        <div className="w-20 h-11 rounded-lg overflow-hidden bg-black/60 border border-white/10 relative group">
                          <img
                            src={cat.image}
                            alt={cat.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                        </div>
                      ) : (
                        <div className="w-20 h-11 rounded-lg bg-black/40 border border-white/5 flex items-center justify-center text-white/60 text-[10px]">
                          No image
                        </div>
                      )}
                    </td>

                    {/* Name & Tagline */}
                    <td className="py-3 px-4">
                      <div className="font-bold text-white text-sm">{cat.name}</div>
                      <div className="text-[11px] text-[#A1A8B7] truncate max-w-xs">
                        {cat.tagline || cat.description || <span className="text-white/60 italic">No tagline</span>}
                      </div>
                      <span className="text-[10px] text-white/60 font-mono">{cat.slug}</span>
                    </td>

                    {/* Sector Type */}
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 uppercase font-mono text-[10px] text-white/80">
                        {cat.type}
                      </span>
                    </td>

                    {/* Accent Color */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-1.5">
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-white/20 shadow-sm"
                          style={{ backgroundColor: cat.color || '#D9A441' }}
                        />
                        <span className="font-mono text-[11px] text-white/70">
                          {cat.color || '#D9A441'}
                        </span>
                      </div>
                    </td>

                    {/* Status Toggle */}
                    <td className="py-3 px-4">
                      <button
                        onClick={() => handleToggleActive(cat)}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold transition-colors cursor-pointer ${
                          cat.isActive !== false
                            ? 'bg-[#39FF88]/15 text-[#39FF88] border border-[#39FF88]/30'
                            : 'bg-white/5 text-white/60 border border-white/10'
                        }`}
                      >
                        {cat.isActive !== false ? (
                          <>
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Active</span>
                          </>
                        ) : (
                          <>
                            <XCircle className="w-3 h-3" />
                            <span>Hidden</span>
                          </>
                        )}
                      </button>
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-right space-x-2">
                      <button
                        onClick={() => handleOpenEdit(cat)}
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white transition-colors cursor-pointer"
                        title="Edit Genre"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(cat._id, cat.name)}
                        className="p-1.5 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors cursor-pointer"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit / Add Modal */}
      <GlassModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={`${editingCategory ? 'Edit Genre / Category' : 'Add New Category'}`}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1">
                Category Name *
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Action, Cyberpunk, Anime"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-black border border-[#6D8F63]/40 text-xs text-white focus:outline-none focus:border-[#39FF88]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1">Sector Type *</label>
              <select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-black border border-[#6D8F63]/40 text-xs text-white focus:outline-none focus:border-[#39FF88]"
              >
                <option value="movie">Movie</option>
                <option value="anime">Anime</option>
                <option value="music">Music</option>
                <option value="game">Game</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1">
              Tagline (Displayed on Explore Cards)
            </label>
            <input
              type="text"
              placeholder="e.g. High stakes, pulse-pounding thrills"
              value={formData.tagline}
              onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-black border border-[#6D8F63]/40 text-xs text-white focus:outline-none focus:border-[#39FF88]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1">
              Card Background Image URL
            </label>
            <div className="flex gap-2">
              <input
                type="url"
                placeholder="https://images.unsplash.com/photo-..."
                value={formData.image}
                onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-black border border-[#6D8F63]/40 text-xs text-white focus:outline-none focus:border-[#39FF88]"
              />
            </div>
            {formData.image && (
              <div className="mt-2 h-20 w-44 rounded-xl overflow-hidden border border-white/20 relative">
                <img
                  src={formData.image}
                  alt="Preview"
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
                <span className="absolute bottom-1 right-2 text-[9px] bg-black/70 px-1 rounded text-white">
                  Preview
                </span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1">
                Display Order
              </label>
              <input
                type="number"
                placeholder="1, 2, 3..."
                value={formData.order}
                onChange={(e) => setFormData({ ...formData, order: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-black border border-[#6D8F63]/40 text-xs text-white focus:outline-none focus:border-[#39FF88]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1">
                Accent Color (Hex)
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={formData.color || '#D9A441'}
                  onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                  className="w-8 h-8 rounded-lg cursor-pointer bg-transparent border-0"
                />
                <input
                  type="text"
                  value={formData.color}
                  onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                  placeholder="#D9A441"
                  className="w-full px-3 py-1.5 rounded-xl bg-black border border-[#6D8F63]/40 text-xs text-white font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1">
                Active Status
              </label>
              <label className="flex items-center gap-2 px-3 py-2 rounded-xl bg-black border border-[#6D8F63]/40 text-xs text-white cursor-pointer mt-0.5">
                <input
                  type="checkbox"
                  checked={formData.isActive}
                  onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                  className="rounded text-[#39FF88]"
                />
                <span>Visible in Explore</span>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1">
              Custom URL Slug (Optional)
            </label>
            <input
              type="text"
              value={formData.slug}
              onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
              placeholder="e.g. action-movies"
              className="w-full px-3.5 py-2 rounded-xl bg-black border border-[#6D8F63]/40 text-xs text-white font-mono focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-3 pt-3">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-white/10 text-xs font-semibold text-white hover:bg-white/20 transition-colors"
            >
              Cancel
            </button>
            <GlassButton type="submit" loading={actionLoading} size="sm">
              Save Genre / Category
            </GlassButton>
          </div>
        </form>
      </GlassModal>
    </div>
  );
};

export default AdminCategories;
