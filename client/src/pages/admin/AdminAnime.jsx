import React, { useState, useEffect } from 'react';
import { Tv, Plus, Edit, Trash2, Search, CheckCircle, Layers, Download, ExternalLink, Play } from 'lucide-react';
import API from '../../services/api';
import GlassModal from '../../components/common/GlassModal';
import GlassButton from '../../components/common/GlassButton';

const AdminAnime = () => {
  const [animes, setAnimes] = useState([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAnime, setEditingAnime] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    altTitle: '',
    synopsis: '',
    releaseYear: 2024,
    status: 'Ongoing',
    totalEpisodes: 12,
    genres: 'Action, Fantasy',
    posterUrl: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=600&q=80',
    backdropUrl: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=1920&q=80',
    episodeUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
    downloadUrl: '',
    rating: 8.8,
    isPublished: true,
    featured: false
  });
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchAnime();
  }, [statusFilter]);

  const fetchAnime = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (statusFilter !== 'All') params.append('status', statusFilter);
      if (search) params.append('search', search);
      params.append('limit', '50');

      const res = await API.get(`/anime?${params.toString()}`);
      if (res.data.success) {
        setAnimes(res.data.data);
        setTotal(res.data.total);
      }
    } catch (err) {
      console.error('[Admin Anime Error]', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchAnime();
  };

  const handleOpenAdd = () => {
    setEditingAnime(null);
    setFormData({
      title: '',
      altTitle: '',
      synopsis: '',
      releaseYear: 2024,
      status: 'Ongoing',
      totalEpisodes: 12,
      genres: 'Action, Fantasy',
      posterUrl: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=600&q=80',
      backdropUrl: 'https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=1920&q=80',
      episodeUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
      downloadUrl: '',
      rating: 8.8,
      isPublished: true,
      featured: false
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (anime) => {
    setEditingAnime(anime);
    setFormData({
      ...anime,
      genres: Array.isArray(anime.genres) ? anime.genres.join(', ') : anime.genres,
      episodeUrl: anime.episodeUrl || anime.seasons?.[0]?.episodes?.[0]?.videoUrl || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
      downloadUrl: anime.downloadUrl || anime.seasons?.[0]?.episodes?.[0]?.downloadUrl || ''
    });
    setIsModalOpen(true);
  };

  const handleTogglePublish = async (anime) => {
    try {
      await API.put(`/anime/${anime._id}`, { isPublished: !anime.isPublished });
      fetchAnime();
    } catch (err) {
      alert('Could not update status');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this anime series?')) return;
    try {
      await API.delete(`/anime/${id}`);
      fetchAnime();
    } catch (err) {
      alert('Delete failed');
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const payload = {
        ...formData,
        genres: typeof formData.genres === 'string'
          ? formData.genres.split(',').map(s => s.trim()).filter(Boolean)
          : formData.genres,
        releaseYear: parseInt(formData.releaseYear) || 2024,
        totalEpisodes: parseInt(formData.totalEpisodes) || 12,
        rating: parseFloat(formData.rating) || 8.5
      };

      if (editingAnime) {
        await API.put(`/anime/${editingAnime._id}`, payload);
      } else {
        await API.post('/anime', payload);
      }

      setIsModalOpen(false);
      fetchAnime();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save anime');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pb-4 border-b border-[#6D8F63]/25">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Tv className="w-5 h-5 text-[#39FF88]" />
            <span>Anime Management ({total})</span>
          </h2>
          <p className="text-xs text-[#6D8F63]">Serialized Japanese animation records, episode seasons, and broadcast statuses</p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#39FF88] text-black text-xs font-bold shadow-glow-emerald hover:bg-[#52ff97] transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Add Anime</span>
        </button>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <form onSubmit={handleSearchSubmit} className="relative sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
          <input
            type="text"
            placeholder="Search anime title or romaji..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-black border border-[#6D8F63]/30 text-xs text-white placeholder-white/30 focus:outline-none focus:ring-1 focus:ring-[#39FF88]"
          />
        </form>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-1.5 rounded-xl bg-black border border-[#6D8F63]/30 text-xs text-white focus:outline-none"
        >
          <option value="All">All Statuses</option>
          <option value="Ongoing">Ongoing</option>
          <option value="Completed">Completed</option>
          <option value="Upcoming">Upcoming</option>
        </select>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-[#6D8F63]/30 overflow-hidden bg-black shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#6D8F63]/10 border-b border-[#6D8F63]/20 text-[#39FF88] uppercase tracking-wider font-mono">
              <tr>
                <th className="py-3 px-4">Poster & Title</th>
                <th className="py-3 px-4">Romaji / Alt</th>
                <th className="py-3 px-4">Episodes / Status</th>
                <th className="py-3 px-4">Rating</th>
                <th className="py-3 px-4">Publish State</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {animes.map((a) => (
                <tr key={a._id} className="hover:bg-white/5 transition-colors">
                  <td className="py-3 px-4 flex items-center gap-3">
                    <img
                      src={a.posterUrl}
                      alt={a.title}
                      className="w-10 h-14 object-cover rounded-lg bg-white/5 flex-shrink-0"
                    />
                    <div>
                      <p className="font-bold text-white max-w-[200px] truncate">{a.title}</p>
                      <p className="text-[11px] text-white/50">{a.genres?.slice(0, 2).join(', ')}</p>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-white/70 font-mono text-[11px]">
                    {a.altTitle || '—'}
                  </td>
                  <td className="py-3 px-4 font-mono">
                    <span className="font-bold text-white">{a.totalEpisodes} Eps</span>
                    <span className="text-[#39FF88] block text-[10px]">{a.status}</span>
                  </td>
                  <td className="py-3 px-4 font-mono font-bold text-amber-400">
                    {a.rating} ★
                  </td>
                  <td className="py-3 px-4">
                    <button
                      onClick={() => handleTogglePublish(a)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold font-mono ${
                        a.isPublished
                          ? 'bg-[#39FF88]/20 text-[#39FF88] border border-[#39FF88]/40'
                          : 'bg-red-500/20 text-red-400 border border-red-500/30'
                      }`}
                    >
                      {a.isPublished ? 'PUBLISHED' : 'DRAFT'}
                    </button>
                  </td>
                  <td className="py-3 px-4 text-right space-x-2">
                    {a.downloadUrl && (
                      <a
                        href={a.downloadUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex p-1.5 rounded-lg bg-[#39FF88]/10 hover:bg-[#39FF88]/20 text-[#39FF88] transition-colors"
                        title="Download Anime / Episodes"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </a>
                    )}
                    <button
                      onClick={() => handleOpenEdit(a)}
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white"
                      title="Edit"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(a._id)}
                      className="p-1.5 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      <GlassModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingAnime ? `Edit Anime: ${editingAnime.title}` : 'Add New Anime Series'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1">Anime Title (English)</label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-black border border-[#6D8F63]/40 text-xs text-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1">Alternative Title (Romaji)</label>
            <input
              type="text"
              value={formData.altTitle}
              onChange={(e) => setFormData({ ...formData, altTitle: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-black border border-[#6D8F63]/40 text-xs text-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1">Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-black border border-[#6D8F63]/40 text-xs text-white focus:outline-none"
              >
                <option value="Ongoing">Ongoing</option>
                <option value="Completed">Completed</option>
                <option value="Upcoming">Upcoming</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1">Total Episodes</label>
              <input
                type="number"
                value={formData.totalEpisodes}
                onChange={(e) => setFormData({ ...formData, totalEpisodes: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-black border border-[#6D8F63]/40 text-xs text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1">Rating</label>
              <input
                type="number"
                step="0.1"
                value={formData.rating}
                onChange={(e) => setFormData({ ...formData, rating: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-black border border-[#6D8F63]/40 text-xs text-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1">Genres</label>
            <input
              type="text"
              value={formData.genres}
              onChange={(e) => setFormData({ ...formData, genres: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-black border border-[#6D8F63]/40 text-xs text-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1">Poster Artwork URL</label>
              <input
                type="url"
                required
                value={formData.posterUrl}
                onChange={(e) => setFormData({ ...formData, posterUrl: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-black border border-[#6D8F63]/40 text-xs text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1">Backdrop Image URL (1920x1080)</label>
              <input
                type="url"
                required
                value={formData.backdropUrl}
                onChange={(e) => setFormData({ ...formData, backdropUrl: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-black border border-[#6D8F63]/40 text-xs text-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Play className="w-3.5 h-3.5 text-[#39FF88]" />
                <span>Episodes Stream Video Link (URL)</span>
              </span>
              <span className="text-[10px] text-white/40 font-mono">Default stream source for episodes</span>
            </label>
            <input
              type="url"
              value={formData.episodeUrl || ''}
              onChange={(e) => setFormData({ ...formData, episodeUrl: e.target.value })}
              placeholder="https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4"
              className="w-full px-3.5 py-2 rounded-xl bg-black border border-[#6D8F63]/40 text-xs text-white focus:outline-none focus:border-[#39FF88]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Download className="w-3.5 h-3.5 text-[#39FF88]" />
                <span>Download Video Link (URL)</span>
              </span>
              <span className="text-[10px] text-white/40 font-mono">Direct download link for episodes</span>
            </label>
            <input
              type="url"
              value={formData.downloadUrl || ''}
              onChange={(e) => setFormData({ ...formData, downloadUrl: e.target.value })}
              placeholder="https://example.com/anime-episode-download.mp4"
              className="w-full px-3.5 py-2 rounded-xl bg-black border border-[#6D8F63]/40 text-xs text-white focus:outline-none focus:border-[#39FF88]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1">Synopsis</label>
            <textarea
              rows={3}
              value={formData.synopsis}
              onChange={(e) => setFormData({ ...formData, synopsis: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-black border border-[#6D8F63]/40 text-xs text-white focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-6 pt-1">
            <label className="flex items-center gap-2 cursor-pointer text-xs text-white">
              <input
                type="checkbox"
                checked={formData.isPublished}
                onChange={(e) => setFormData({ ...formData, isPublished: e.target.checked })}
                className="rounded border-[#6D8F63] bg-black text-[#39FF88]"
              />
              <span>Published Immediately</span>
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
              Save Anime
            </GlassButton>
          </div>
        </form>
      </GlassModal>
    </div>
  );
};

export default AdminAnime;
