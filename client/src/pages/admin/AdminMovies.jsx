import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Film, Plus, Edit, Trash2, Search, Eye, EyeOff, Star, CheckCircle, Download } from 'lucide-react';
import API from '../../services/api';
import GlassModal from '../../components/common/GlassModal';
import GlassButton from '../../components/common/GlassButton';

const AdminMovies = () => {
  const [movies, setMovies] = useState([]);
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

  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMovie, setEditingMovie] = useState(null);
  const [formData, setFormData] = useState({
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
    ratingSource: 'IMDb',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
    downloadUrl: '',
    trailerUrl: '',
    isPublished: true,
    featured: false
  });
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchMovies();
  }, [genreFilter]);

  const fetchMovies = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (genreFilter !== 'All') params.append('genre', genreFilter);
      if (search) params.append('search', search);
      params.append('limit', '50');

      const res = await API.get(`/movies?${params.toString()}`);
      if (res.data.success) {
        setMovies(res.data.data);
        setTotal(res.data.total);
      }
    } catch (err) {
      console.error('[Admin Movies Error]', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchMovies();
  };

  const handleOpenAdd = () => {
    setEditingMovie(null);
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
      ratingSource: 'IMDb',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      downloadUrl: '',
      trailerUrl: '',
      isPublished: true,
      featured: false
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (movie) => {
    setEditingMovie(movie);
    setFormData({
      ...movie,
      trailerUrl: movie.trailerUrl || '',
      downloadUrl: movie.downloadUrl || '',
      genres: Array.isArray(movie.genres) ? movie.genres.join(', ') : movie.genres,
      cast: Array.isArray(movie.cast) ? movie.cast.join(', ') : movie.cast
    });
    setIsModalOpen(true);
  };

  const handleTogglePublish = async (movie) => {
    try {
      await API.put(`/movies/${movie._id}`, { isPublished: !movie.isPublished });
      fetchMovies();
    } catch (err) {
      alert('Could not update status');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this movie record?')) return;
    try {
      await API.delete(`/movies/${id}`);
      fetchMovies();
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
        cast: typeof formData.cast === 'string'
          ? formData.cast.split(',').map(s => s.trim()).filter(Boolean)
          : formData.cast,
        releaseYear: parseInt(formData.releaseYear) || 2024,
        rating: parseFloat(formData.rating) || 8.0
      };

      if (editingMovie) {
        await API.put(`/movies/${editingMovie._id}`, payload);
      } else {
        await API.post('/movies', payload);
      }

      setIsModalOpen(false);
      fetchMovies();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to save movie');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pb-4 border-b border-[#6D8F63]/25">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Film className="w-5 h-5 text-[#39FF88]" />
            <span>Movies Management ({total})</span>
          </h2>
          <p className="text-xs text-[#6D8F63]">CRUD operations, stream sources, posters, metadata, and publishing controls</p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#39FF88] text-black text-xs font-bold shadow-glow-emerald hover:bg-[#52ff97] transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add Movie</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <form onSubmit={handleSearchSubmit} className="relative sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
          <input
            type="text"
            placeholder="Search movie title or director..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-black border border-[#6D8F63]/30 text-xs text-white placeholder-white/30 focus:outline-none focus:ring-1 focus:ring-[#39FF88]"
          />
        </form>

        <select
          value={genreFilter}
          onChange={(e) => setGenreFilter(e.target.value)}
          className="px-3 py-1.5 rounded-xl bg-black border border-[#6D8F63]/30 text-xs text-white focus:outline-none"
        >
          <option value="All">All Genres</option>
          <option value="Action">Action</option>
          <option value="Adventure">Adventure</option>
          <option value="Science Fiction">Science Fiction</option>
          <option value="Drama">Drama</option>
          <option value="Thriller">Thriller</option>
          <option value="Crime">Crime</option>
        </select>
      </div>

      {/* Movies Table */}
      <div className="rounded-2xl border border-[#6D8F63]/30 overflow-hidden bg-black shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#6D8F63]/10 border-b border-[#6D8F63]/20 text-[#39FF88] uppercase tracking-wider font-mono">
              <tr>
                <th className="py-3 px-4">Poster & Title</th>
                <th className="py-3 px-4">Genres</th>
                <th className="py-3 px-4">Year / Duration</th>
                <th className="py-3 px-4">Rating & Views</th>
                <th className="py-3 px-4">Publish State</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {movies.map((m) => (
                <tr key={m._id} className="hover:bg-white/5 transition-colors">
                  <td className="py-3 px-4 flex items-center gap-3">
                    <img
                      src={m.posterUrl}
                      alt={m.title}
                      className="w-10 h-14 object-cover rounded-lg bg-white/5 flex-shrink-0"
                    />
                    <div>
                      <p className="font-bold text-white max-w-[220px] truncate">{m.title}</p>
                      <p className="text-[11px] text-white/50">{m.director}</p>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-white/70">
                    {m.genres?.slice(0, 2).join(', ')}
                  </td>
                  <td className="py-3 px-4 text-white/50 font-mono">
                    {m.releaseYear} • {m.duration}
                  </td>
                  <td className="py-3 px-4 font-mono">
                    <span className="font-bold text-amber-400">{m.rating} ★</span>
                    <span className="text-white/40 block text-[10px]">{m.views?.toLocaleString()} views</span>
                  </td>
                  <td className="py-3 px-4">
                    <button
                      onClick={() => handleTogglePublish(m)}
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold font-mono ${
                        m.isPublished
                          ? 'bg-[#39FF88]/20 text-[#39FF88] border border-[#39FF88]/40'
                          : 'bg-red-500/20 text-red-400 border border-red-500/30'
                      }`}
                    >
                      {m.isPublished ? 'PUBLISHED' : 'DRAFT'}
                    </button>
                  </td>
                  <td className="py-3 px-4 text-right space-x-2">
                    {m.trailerUrl && (
                      <a
                        href={m.trailerUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-400 inline-flex items-center justify-center align-middle"
                        title="Watch Trailer on YouTube/Source"
                      >
                        <Film className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {m.downloadUrl && (
                      <a
                        href={m.downloadUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 inline-flex items-center justify-center align-middle"
                        title="Download Source Video"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </a>
                    )}
                    <button
                      onClick={() => handleOpenEdit(m)}
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white"
                      title="Edit"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(m._id)}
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

      {/* Add / Edit Movie Modal */}
      <GlassModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingMovie ? `Edit Movie: ${editingMovie.title}` : 'Add New Movie'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1">Movie Title</label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-black border border-[#6D8F63]/40 text-xs text-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1">Director</label>
              <input
                type="text"
                value={formData.director}
                onChange={(e) => setFormData({ ...formData, director: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-black border border-[#6D8F63]/40 text-xs text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1">Cast (comma separated)</label>
              <input
                type="text"
                value={formData.cast}
                onChange={(e) => setFormData({ ...formData, cast: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-black border border-[#6D8F63]/40 text-xs text-white focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1">Release Year</label>
              <input
                type="number"
                value={formData.releaseYear}
                onChange={(e) => setFormData({ ...formData, releaseYear: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-black border border-[#6D8F63]/40 text-xs text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1">Duration</label>
              <input
                type="text"
                value={formData.duration}
                onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                className="w-full px-3.5 py-2 rounded-xl bg-black border border-[#6D8F63]/40 text-xs text-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1">Rating (1-10)</label>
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
            <label className="block text-xs font-semibold text-white/70 mb-1">Genres (comma separated)</label>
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
                <Film className="w-3.5 h-3.5 text-[#39FF88]" />
                <span>Official Trailer Video Link (YouTube / MP4)</span>
              </span>
              <span className="text-[10px] text-white/40 font-mono">YouTube URL or direct video stream</span>
            </label>
            <input
              type="url"
              placeholder="https://www.youtube.com/watch?v=..."
              value={formData.trailerUrl || ''}
              onChange={(e) => setFormData({ ...formData, trailerUrl: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-black border border-[#6D8F63]/40 text-xs text-white focus:outline-none focus:border-[#39FF88]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1">Authorized Stream Video URL</label>
            <input
              type="url"
              value={formData.videoUrl}
              onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-black border border-[#6D8F63]/40 text-xs text-white focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Download className="w-3.5 h-3.5 text-[#39FF88]" />
                <span>Download Video Link</span>
              </span>
              <span className="text-[10px] text-white/40 font-mono">Direct download URL</span>
            </label>
            <input
              type="url"
              placeholder="https://example.com/movie-download.mp4"
              value={formData.downloadUrl || ''}
              onChange={(e) => setFormData({ ...formData, downloadUrl: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-black border border-[#6D8F63]/40 text-xs text-white focus:outline-none focus:border-[#39FF88]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1">Description</label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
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

            <label className="flex items-center gap-2 cursor-pointer text-xs text-white">
              <input
                type="checkbox"
                checked={formData.featured}
                onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                className="rounded border-[#6D8F63] bg-black text-[#39FF88]"
              />
              <span>Featured Spotlight</span>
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
              Save Movie
            </GlassButton>
          </div>
        </form>
      </GlassModal>
    </div>
  );
};

export default AdminMovies;
