import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Music, Plus, Edit, Trash2, Search, Headphones, Play, Film } from 'lucide-react';
import API from '../../services/api';
import GlassModal from '../../components/common/GlassModal';
import GlassButton from '../../components/common/GlassButton';
import { getYouTubeMusicId } from '../../context/MusicPlayerContext';

const AdminMusic = () => {
  const [songs, setSongs] = useState([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [genreFilter, setGenreFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    if (searchParams.get('create') === 'true') {
      handleOpenAdd();
      searchParams.delete('create');
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams]);

  // Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSong, setEditingSong] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    artist: '',
    album: 'Single',
    genre: 'Pop',
    duration: '3:30',
    releaseYear: 2024,
    coverUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80',
    audioUrl: 'https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=electronic-future-beats-117997.mp3',
    lyrics: '',
    isPublished: true,
    featured: false
  });
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchSongs();
  }, [genreFilter]);

  const fetchSongs = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (genreFilter !== 'All') params.append('genre', genreFilter);
      if (search) params.append('search', search);
      params.append('limit', '50');

      const res = await API.get(`/music/songs?${params.toString()}`);
      if (res.data.success) {
        setSongs(res.data.data);
        setTotal(res.data.total);
      }
    } catch (err) {
      console.error('[Admin Music Error]', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchSongs();
  };

  const handleOpenAdd = () => {
    setEditingSong(null);
    setFormData({
      title: '',
      artist: '',
      album: 'Single',
      genre: 'Pop',
      duration: '3:30',
      releaseYear: 2024,
      coverUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80',
      audioUrl: 'https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=electronic-future-beats-117997.mp3',
      lyrics: '',
      isPublished: true,
      featured: false
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (song) => {
    setEditingSong(song);
    setFormData({ ...song });
    setIsModalOpen(true);
  };

  const handleTogglePublish = async (song) => {
    try {
      await API.put(`/music/songs/${song._id}`, { isPublished: !song.isPublished });
      fetchSongs();
    } catch (err) {
      alert('Could not update status');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this song from catalog?')) return;
    try {
      await API.delete(`/music/songs/${id}`);
      fetchSongs();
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
        releaseYear: parseInt(formData.releaseYear) || 2024
      };

      if (editingSong) {
        await API.put(`/music/songs/${editingSong._id}`, payload);
      } else {
        await API.post('/music/songs', payload);
      }

      setIsModalOpen(false);
      fetchSongs();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save song');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pb-5 border-b border-white/10">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#A855F7]/15 text-[#A855F7] border border-[#A855F7]/30">
              <Music className="w-5 h-5" />
            </div>
            <span>Music Management ({total})</span>
          </h2>
          <p className="text-xs text-white/50 mt-1">Audio catalog tracks, artists, albums, licensed audio streaming files</p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#A855F7] text-white text-xs font-bold shadow-[0_0_20px_rgba(168,85,247,0.3)] hover:bg-[#9333ea] transition-all active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Add Song</span>
        </button>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <form onSubmit={handleSearchSubmit} className="relative sm:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
          <input
            type="text"
            placeholder="Search song title or artist..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-white/40 focus:outline-none focus:border-[#A855F7] focus:bg-white/[0.07] transition-all"
          />
        </form>

        <select
          value={genreFilter}
          onChange={(e) => setGenreFilter(e.target.value)}
          className="px-3.5 py-2 rounded-xl bg-[#0B0E17] border border-white/10 text-xs text-white focus:outline-none focus:border-[#A855F7]"
        >
          <option value="All">All Genres</option>
          <option value="Tamil">Tamil</option>
          <option value="English">English</option>
          <option value="Hindi">Hindi</option>
          <option value="Pop">Pop</option>
          <option value="Electronic">Electronic</option>
          <option value="Lo-fi">Lo-fi</option>
        </select>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-white/10 overflow-hidden bg-[#0A0D14]/90 backdrop-blur-xl shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-white/[0.03] border-b border-white/10 text-white/50 uppercase tracking-wider font-mono text-[11px]">
              <tr>
                <th className="py-3 px-4">Track & Artist</th>
                <th className="py-3 px-4">Album</th>
                <th className="py-3 px-4">Genre / Duration</th>
                <th className="py-3 px-4">Stream Plays</th>
                <th className="py-3 px-4">Publish State</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {songs.map((s) => (
                <tr key={s._id} className="hover:bg-white/5 transition-colors">
                  <td className="py-3 px-4 flex items-center gap-3">
                    <img
                      src={s.coverUrl}
                      alt={s.title}
                      className="w-10 h-10 object-cover rounded-lg bg-white/5 flex-shrink-0"
                    />
                    <div>
                      <div className="flex items-center gap-1.5">
                        <p className="font-bold text-white max-w-[200px] truncate">{s.title}</p>
                        {getYouTubeMusicId(s.audioUrl) && (
                          <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-red-600/20 text-red-400 border border-red-500/30">
                            YT
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#39FF88]">{s.artist}</p>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-white/60">
                    {s.album || 'Single'}
                  </td>
                  <td className="py-3 px-4 text-white/50 font-mono">
                    {s.genre} • {s.duration}
                  </td>
                  <td className="py-3 px-4 font-mono font-bold text-white">
                    {s.plays?.toLocaleString() || 0}
                  </td>
                  <td className="py-3 px-4">
                    <button
                      onClick={() => handleTogglePublish(s)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold font-mono ${
                        s.isPublished
                          ? 'bg-[#39FF88]/20 text-[#39FF88] border border-[#39FF88]/40'
                          : 'bg-red-500/20 text-red-400 border border-red-500/30'
                      }`}
                    >
                      {s.isPublished ? 'PUBLISHED' : 'DRAFT'}
                    </button>
                  </td>
                  <td className="py-3 px-4 text-right space-x-2">
                    <button
                      onClick={() => handleOpenEdit(s)}
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white"
                      title="Edit"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(s._id)}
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
        title={editingSong ? `Edit Track: ${editingSong.title}` : 'Add New Track'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1">Track Title</label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#A855F7] focus:bg-white/[0.07] transition-all"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1">Artist Name</label>
              <input
                type="text"
                required
                value={formData.artist}
                onChange={(e) => setFormData({ ...formData, artist: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#A855F7] focus:bg-white/[0.07] transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1">Album Title</label>
              <input
                type="text"
                value={formData.album}
                onChange={(e) => setFormData({ ...formData, album: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#A855F7] focus:bg-white/[0.07] transition-all"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1">Genre</label>
              <input
                type="text"
                value={formData.genre}
                onChange={(e) => setFormData({ ...formData, genre: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#A855F7] focus:bg-white/[0.07] transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1">Duration (mm:ss)</label>
              <input
                type="text"
                value={formData.duration}
                onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#A855F7] focus:bg-white/[0.07] transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1">Release Year</label>
              <input
                type="number"
                value={formData.releaseYear}
                onChange={(e) => setFormData({ ...formData, releaseYear: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#A855F7] focus:bg-white/[0.07] transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1">Cover Artwork URL</label>
            <input
              type="url"
              required
              value={formData.coverUrl}
              onChange={(e) => setFormData({ ...formData, coverUrl: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#A855F7] focus:bg-white/[0.07] transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1 flex items-center justify-between">
              <span>Streamable Audio URL or YouTube Music Link</span>
              <span className="text-[10px] text-[#39FF88] font-mono">Supports MP3 & YouTube / YouTube Music</span>
            </label>
            <input
              type="url"
              required
              placeholder="https://music.youtube.com/watch?v=... or https://.../audio.mp3"
              value={formData.audioUrl}
              onChange={(e) => setFormData({ ...formData, audioUrl: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#A855F7] focus:bg-white/[0.07] transition-all focus:border-[#39FF88]"
            />
          </div>

          <div className="flex items-center gap-6 pt-1">
            <label className="flex items-center gap-2 cursor-pointer text-xs text-white">
              <input
                type="checkbox"
                checked={formData.isPublished}
                onChange={(e) => setFormData({ ...formData, isPublished: e.target.checked })}
                className="rounded border-white/20 bg-black text-[#39FF88]"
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
              Save Track
            </GlassButton>
          </div>
        </form>
      </GlassModal>
    </div>
  );
};

export default AdminMusic;
