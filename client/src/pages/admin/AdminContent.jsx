import React, { useState, useEffect } from 'react';
import { Film, Tv, Music, Gamepad2, Plus, Edit, Trash2, Search, Check, X } from 'lucide-react';
import API from '../../services/api';
import GlassModal from '../../components/common/GlassModal';
import GlassButton from '../../components/common/GlassButton';

const AdminContent = () => {
  const [activeTab, setActiveTab] = useState('movies');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [formData, setFormData] = useState({});
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchContent();
  }, [activeTab]);

  const fetchContent = async () => {
    try {
      setLoading(true);
      let endpoint = '/movies';
      if (activeTab === 'anime') endpoint = '/anime';
      if (activeTab === 'music') endpoint = '/music/songs';
      if (activeTab === 'games') endpoint = '/games';

      const res = await API.get(`${endpoint}?limit=50`);
      if (res.data.success) {
        setItems(res.data.data);
      }
    } catch (err) {
      console.error('[Fetch Content Error]', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAdd = () => {
    setEditingItem(null);
    if (activeTab === 'movies') {
      setFormData({
        title: '',
        description: '',
        releaseYear: 2024,
        duration: '120 min',
        genres: 'Action, Sci-Fi',
        director: '',
        cast: '',
        posterUrl: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=600&q=80',
        backdropUrl: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=1920&q=80',
        rating: 8.5,
        videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4'
      });
    } else if (activeTab === 'anime') {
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
        rating: 8.8
      });
    } else if (activeTab === 'music') {
      setFormData({
        title: '',
        artist: '',
        album: 'Single',
        genre: 'Pop',
        duration: '3:30',
        releaseYear: 2024,
        coverUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80',
        audioUrl: 'https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=electronic-future-beats-117997.mp3'
      });
    } else if (activeTab === 'games') {
      setFormData({
        title: '',
        description: '',
        genre: 'Action',
        platform: 'Web, PC',
        developer: '',
        releaseYear: 2024,
        rating: 9.0,
        thumbnail: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=600&q=80',
        banner: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1920&q=80',
        isEmbedded: true,
        gameType: 'playable_2048'
      });
    }
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setFormData({
      ...item,
      genres: Array.isArray(item.genres) ? item.genres.join(', ') : item.genres,
      cast: Array.isArray(item.cast) ? item.cast.join(', ') : item.cast,
      platform: Array.isArray(item.platform) ? item.platform.join(', ') : item.platform
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this record?')) return;
    try {
      let endpoint = `/movies/${id}`;
      if (activeTab === 'anime') endpoint = `/anime/${id}`;
      if (activeTab === 'music') endpoint = `/music/songs/${id}`;
      if (activeTab === 'games') endpoint = `/games/${id}`;

      await API.delete(endpoint);
      fetchContent();
    } catch (err) {
      alert('Delete failed');
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setActionLoading(true);

    try {
      const payload = { ...formData };
      if (typeof payload.genres === 'string') {
        payload.genres = payload.genres.split(',').map(s => s.trim()).filter(Boolean);
      }
      if (typeof payload.cast === 'string') {
        payload.cast = payload.cast.split(',').map(s => s.trim()).filter(Boolean);
      }
      if (typeof payload.platform === 'string') {
        payload.platform = payload.platform.split(',').map(s => s.trim()).filter(Boolean);
      }

      let endpoint = '/movies';
      if (activeTab === 'anime') endpoint = '/anime';
      if (activeTab === 'music') endpoint = '/music/songs';
      if (activeTab === 'games') endpoint = '/games';

      if (editingItem) {
        await API.put(`${endpoint}/${editingItem._id}`, payload);
      } else {
        await API.post(endpoint, payload);
      }

      setIsModalOpen(false);
      fetchContent();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save record');
    } finally {
      setActionLoading(false);
    }
  };

  const filteredItems = items.filter(i =>
    (i.title || '').toLowerCase().includes(search.toLowerCase()) ||
    (i.artist || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pb-4 border-b border-[#6D8F63]/25">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Film className="w-5 h-5 text-[#39FF88]" />
            <span>Content Management</span>
          </h2>
          <p className="text-xs text-[#6D8F63]">Add, modify, and delete movies, anime, songs, and games</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#39FF88] text-black text-xs font-bold shadow-glow-emerald hover:bg-[#52ff97] transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add New {activeTab.slice(0, -1)}</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div className="flex items-center gap-2">
          {[
            { id: 'movies', label: 'Movies', icon: Film, color: '#D21319' },
            { id: 'anime', label: 'Anime', icon: Tv, color: '#D41514' },
            { id: 'music', label: 'Music', icon: Music, color: '#E10600' },
            { id: 'games', label: 'Games', icon: Gamepad2, color: '#A31C1B' }
          ].map((tab) => {
            const Icon = tab.icon;
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => { setActiveTab(tab.id); setSearch(''); }}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  isSelected
                    ? 'bg-white text-black shadow-lg'
                    : 'bg-white/5 text-neutral-400 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" style={{ color: isSelected ? tab.color : undefined }} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        <div className="relative w-48 sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
          <input
            type="text"
            placeholder={`Filter ${activeTab}...`}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-black border border-[#6D8F63]/30 text-xs text-white placeholder-white/30 focus:outline-none focus:ring-1 focus:ring-[#39FF88]"
          />
        </div>
      </div>

      {/* Content Table */}
      <div className="rounded-2xl border border-[#6D8F63]/30 overflow-hidden bg-black shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#6D8F63]/10 border-b border-[#6D8F63]/20 text-[#39FF88] uppercase tracking-wider font-mono">
              <tr>
                <th className="py-3 px-4">Item</th>
                <th className="py-3 px-4">Details / Genre</th>
                <th className="py-3 px-4">Year / Status</th>
                <th className="py-3 px-4">Rating / Plays</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredItems.map((item) => (
                <tr key={item._id} className="hover:bg-white/5 transition-colors">
                  <td className="py-3 px-4 flex items-center gap-3">
                    <img
                      src={item.posterUrl || item.thumbnail || item.coverUrl}
                      alt={item.title}
                      className="w-10 h-14 object-cover rounded-lg bg-white/5 flex-shrink-0"
                    />
                    <div>
                      <p className="font-bold text-white max-w-[200px] truncate">{item.title}</p>
                      {item.artist && <p className="text-[11px] text-white/50">{item.artist}</p>}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-white/70">
                    {Array.isArray(item.genres) ? item.genres.join(', ') : item.genre || item.genres || '—'}
                  </td>
                  <td className="py-3 px-4 text-white/50 font-mono">
                    {item.releaseYear || item.status || '—'}
                  </td>
                  <td className="py-3 px-4 font-mono font-bold text-amber-400">
                    {item.rating ? `${item.rating} ★` : `${item.plays || 0} plays`}
                  </td>
                  <td className="py-3 px-4 text-right space-x-2">
                    <button
                      onClick={() => handleOpenEdit(item)}
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white"
                      title="Edit"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(item._id)}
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

      {/* Add / Edit Form Modal */}
      <GlassModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={`${editingItem ? 'Edit' : 'Add New'} ${activeTab.slice(0, -1).toUpperCase()}`}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1">Title</label>
            <input
              type="text"
              required
              value={formData.title || ''}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-black border border-[#6D8F63]/40 text-xs text-white focus:outline-none"
            />
          </div>

          {activeTab === 'anime' && (
            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1">Alternative Title (Romaji)</label>
              <input
                type="text"
                value={formData.altTitle || ''}
                onChange={(e) => setFormData({ ...formData, altTitle: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-black border border-[#6D8F63]/40 text-xs text-white focus:outline-none"
              />
            </div>
          )}

          {activeTab === 'music' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-white/70 mb-1">Artist</label>
                <input
                  type="text"
                  required
                  value={formData.artist || ''}
                  onChange={(e) => setFormData({ ...formData, artist: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-black border border-[#6D8F63]/40 text-xs text-white focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-white/70 mb-1">Album</label>
                <input
                  type="text"
                  value={formData.album || ''}
                  onChange={(e) => setFormData({ ...formData, album: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl bg-black border border-[#6D8F63]/40 text-xs text-white focus:outline-none"
                />
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1">Genres / Categories</label>
              <input
                type="text"
                value={formData.genres || formData.genre || ''}
                onChange={(e) => setFormData({ ...formData, genres: e.target.value, genre: e.target.value })}
                placeholder="Comma separated"
                className="w-full px-3.5 py-2 rounded-xl bg-black border border-[#6D8F63]/40 text-xs text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1">Release Year</label>
              <input
                type="number"
                value={formData.releaseYear || 2024}
                onChange={(e) => setFormData({ ...formData, releaseYear: parseInt(e.target.value) })}
                className="w-full px-3.5 py-2 rounded-xl bg-black border border-[#6D8F63]/40 text-xs text-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1">Media Poster / Thumbnail / Cover URL</label>
            <input
              type="url"
              required
              value={formData.posterUrl || formData.thumbnail || formData.coverUrl || ''}
              onChange={(e) => setFormData({
                ...formData,
                posterUrl: e.target.value,
                thumbnail: e.target.value,
                coverUrl: e.target.value
              })}
              className="w-full px-3.5 py-2 rounded-xl bg-black border border-[#6D8F63]/40 text-xs text-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1">Authorized Stream URL / Audio / Video</label>
            <input
              type="url"
              value={formData.videoUrl || formData.audioUrl || ''}
              onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value, audioUrl: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-black border border-[#6D8F63]/40 text-xs text-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1">Description / Synopsis</label>
            <textarea
              rows={3}
              value={formData.description || formData.synopsis || ''}
              onChange={(e) => setFormData({ ...formData, description: e.target.value, synopsis: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-black border border-[#6D8F63]/40 text-xs text-white focus:outline-none"
            />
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
              Save {activeTab.slice(0, -1)}
            </GlassButton>
          </div>
        </form>
      </GlassModal>
    </div>
  );
};

export default AdminContent;
