import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Film, Plus, Edit, Trash2, Search, Eye, EyeOff, Star, CheckCircle, Download, ExternalLink, Sparkles, Wand2, Camera, Image as ImageIcon, X, Zap } from 'lucide-react';
import API from '../../services/api';
import GlassModal from '../../components/common/GlassModal';
import GlassButton from '../../components/common/GlassButton';
import AdminUniverseModal from '../../components/admin/AdminUniverseModal';

const AdminMovies = () => {
  const [movies, setMovies] = useState([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [genreFilter, setGenreFilter] = useState('All');
  const [studioFilter, setStudioFilter] = useState('All');
  const [universeFilter, setUniverseFilter] = useState('All');
  const [searchParams, setSearchParams] = useSearchParams();
  const [statusFilter, setStatusFilter] = useState(() => searchParams.get('featured') === 'true' ? 'featured' : 'all');
  const [loading, setLoading] = useState(true);

  // Modals
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isUniverseModalOpen, setIsUniverseModalOpen] = useState(false);
  const [editingMovie, setEditingMovie] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [autofillLoading, setAutofillLoading] = useState(false);
  const [autofillStatus, setAutofillStatus] = useState('');
  const [newStillUrl, setNewStillUrl] = useState('');

  // IMDb Multi-Candidate Search State
  const [candidates, setCandidates] = useState([]);
  const [candidatesLoading, setCandidatesLoading] = useState(false);
  const [showCandidates, setShowCandidates] = useState(false);
  const [selectedCandidateId, setSelectedCandidateId] = useState(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    releaseYear: 2024,
    duration: '120 min',
    genres: 'Action, Sci-Fi',
    studio: 'Warner Bros. Pictures',
    universe: 'None',
    director: '',
    directorImage: '',
    directorRole: 'Director & Writer',
    directorDetails: 'Screenplay & Direction',
    cast: '',
    castMembers: [],
    posterUrl: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=600&q=80',
    backdropUrl: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=1920&q=80',
    screenshots: [],
    rating: 8.5,
    ratingSource: 'IMDb',
    videoUrl: '',
    downloadUrl: '',
    trailerUrl: '',
    isPublished: true,
    featured: false
  });

  const applyMetadataToForm = (d) => {
    setFormData(prev => ({
      ...prev,
      title: d.title || prev.title,
      director: d.director || prev.director,
      directorImage: d.directorImage || prev.directorImage,
      directorRole: d.directorRole || prev.directorRole,
      directorDetails: d.directorDetails || prev.directorDetails,
      cast: Array.isArray(d.cast) ? d.cast.join(', ') : (d.cast || prev.cast),
      castMembers: d.castMembers || prev.castMembers,
      releaseYear: d.releaseYear || prev.releaseYear,
      duration: d.duration || prev.duration,
      rating: d.rating || prev.rating,
      ratingSource: 'IMDb',
      genres: d.genres || prev.genres,
      studio: d.studio || prev.studio,
      posterUrl: d.posterUrl || prev.posterUrl,
      backdropUrl: d.backdropUrl || prev.backdropUrl,
      screenshots: (d.screenshots && d.screenshots.length > 0) ? d.screenshots : prev.screenshots,
      trailerUrl: d.trailerUrl || prev.trailerUrl,
      description: d.description || prev.description
    }));
    setAutofillStatus(`✓ Loaded "${d.title}" (${d.releaseYear}) • ★ ${d.rating} IMDb`);
    setTimeout(() => setAutofillStatus(''), 7000);
  };

  const handleAutofill = async (targetTitle = formData.title) => {
    const query = (targetTitle || formData.title || '').trim();
    if (!query) {
      alert('Please enter a movie title or IMDb ID/link first (e.g. Inception, X-Men, Oppenheimer, tt1375666)');
      return;
    }

    // If query is an exact IMDb ID or link, fetch directly
    if (/^tt\d{7,9}$/i.test(query) || query.includes('imdb.com/title/')) {
      handleAutofillDirect(query);
      return;
    }

    // Otherwise, search all candidates from IMDb & OMDb so the admin can pick the exact movie!
    setCandidatesLoading(true);
    setShowCandidates(true);
    setCandidates([]);
    setAutofillStatus('');

    try {
      const res = await API.get(`/movies/search-imdb?query=${encodeURIComponent(query)}`);
      if (res.data?.success && Array.isArray(res.data?.data) && res.data.data.length > 0) {
        setCandidates(res.data.data);
      } else {
        handleAutofillDirect(query);
      }
    } catch (err) {
      console.warn('Search candidates error:', err);
      handleAutofillDirect(query);
    } finally {
      setCandidatesLoading(false);
    }
  };

  const handleAutofillDirect = async (query) => {
    setAutofillLoading(true);
    setAutofillStatus('');
    try {
      const isId = /^tt\d{7,9}$/i.test(query);
      const endpoint = isId ? `/movies/autofill?imdbId=${encodeURIComponent(query)}` : `/movies/autofill?title=${encodeURIComponent(query)}`;
      const res = await API.get(endpoint);
      if (res.data?.success && res.data?.data) {
        applyMetadataToForm(res.data.data);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Could not fetch IMDb details for this title. Please check the name or enter manually.');
    } finally {
      setAutofillLoading(false);
    }
  };

  const handleSelectCandidate = async (candidate) => {
    if (!candidate) return;
    setSelectedCandidateId(candidate.imdbId);
    setAutofillLoading(true);
    setAutofillStatus(`Fetching full details for "${candidate.title}" (${candidate.releaseYear || ''})...`);

    try {
      const param = candidate.imdbId ? `imdbId=${encodeURIComponent(candidate.imdbId)}` : `title=${encodeURIComponent(candidate.title)}`;
      const res = await API.get(`/movies/autofill?${param}`);
      if (res.data?.success && res.data?.data) {
        applyMetadataToForm(res.data.data);
        setShowCandidates(false);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Could not fetch IMDb details for this title.');
    } finally {
      setAutofillLoading(false);
    }
  };

  const handleOpenAdd = () => {
    setEditingMovie(null);
    setAutofillStatus('');
    setNewStillUrl('');
    setCandidates([]);
    setShowCandidates(false);
    setSelectedCandidateId(null);
    setFormData({
      title: '',
      description: '',
      releaseYear: 2024,
      duration: '120 min',
      genres: 'Action, Sci-Fi',
      studio: 'Warner Bros. Pictures',
      director: '',
      directorImage: '',
      directorRole: 'Director & Writer',
      directorDetails: 'Screenplay & Direction',
      cast: '',
      castMembers: [],
      posterUrl: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=600&q=80',
      backdropUrl: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=1920&q=80',
      screenshots: [],
      rating: 8.5,
      ratingSource: 'IMDb',
      videoUrl: '',
      downloadUrl: '',
      trailerUrl: '',
      isPublished: true,
      featured: false
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (movie) => {
    setEditingMovie(movie);
    setAutofillStatus('');
    setNewStillUrl('');
    setCandidates([]);
    setShowCandidates(false);
    setSelectedCandidateId(null);
    setFormData({
      ...movie,
      directorImage: movie.directorImage || '',
      directorRole: movie.directorRole || 'Director & Writer',
      directorDetails: movie.directorDetails || 'Screenplay & Direction',
      castMembers: movie.castMembers || [],
      studio: movie.studio || 'Warner Bros. Pictures',
      screenshots: Array.isArray(movie.screenshots) ? movie.screenshots : [],
      trailerUrl: movie.trailerUrl || '',
      downloadUrl: movie.downloadUrl || '',
      genres: Array.isArray(movie.genres) ? movie.genres.join(', ') : movie.genres,
      cast: Array.isArray(movie.cast) ? movie.cast.join(', ') : movie.cast
    });
    setIsModalOpen(true);
  };

  const handleAddStill = () => {
    const raw = newStillUrl.trim();
    if (!raw) return;
    const urls = raw.split(/[\n,]+/).map(u => u.trim()).filter(Boolean);
    if (urls.length === 0) return;

    setFormData(prev => ({
      ...prev,
      screenshots: [...(prev.screenshots || []), ...urls]
    }));
    setNewStillUrl('');
  };

  const handleRemoveStill = (indexToRemove) => {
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

    if (!videoId) {
      alert('Please provide a valid YouTube Trailer URL first to extract stills.');
      return;
    }

    const stills = [
      formData.backdropUrl,
      `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
      `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
      `https://img.youtube.com/vi/${videoId}/sddefault.jpg`,
      formData.posterUrl
    ].filter(Boolean);

    const merged = [...(formData.screenshots || []), ...stills].filter((u, i, arr) => arr.indexOf(u) === i);
    setFormData(prev => ({ ...prev, screenshots: merged }));
  };

  useEffect(() => {
    fetchMovies();
  }, [genreFilter, studioFilter, statusFilter]);

  // Sync statusFilter if URL changes
  useEffect(() => {
    const isFeatured = searchParams.get('featured') === 'true';
    if (isFeatured && statusFilter !== 'featured') {
      setStatusFilter('featured');
    }
  }, [searchParams]);

  // Handle URL creation trigger (?create=true or ?edit=ID)
  useEffect(() => {
    if (searchParams.get('create') === 'true') {
      handleOpenAdd();
      searchParams.delete('create');
      setSearchParams(searchParams, { replace: true });
    }
    const editId = searchParams.get('edit');
    if (editId && movies.length > 0) {
      const target = movies.find(m => m._id === editId);
      if (target) {
        handleOpenEdit(target);
        searchParams.delete('edit');
        setSearchParams(searchParams, { replace: true });
      }
    }
  }, [searchParams, movies]);

  const fetchMovies = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      params.append('all', 'true');
      if (genreFilter !== 'All') params.append('genre', genreFilter);
      if (studioFilter !== 'All') params.append('studio', studioFilter);
      if (search) params.append('search', search);
      if (statusFilter === 'featured') params.append('featured', 'true');
      if (statusFilter === 'published') params.append('isPublished', 'true');
      if (statusFilter === 'draft') params.append('isPublished', 'false');
      params.append('limit', '100');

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

  const handleToggleFeatured = async (movie) => {
    try {
      await API.put(`/movies/${movie._id}`, { featured: !movie.featured });
      fetchMovies();
    } catch (err) {
      alert('Could not update Hero Banner spotlight status');
    }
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
        studio: formData.studio || 'Warner Bros. Pictures',
        screenshots: Array.isArray(formData.screenshots)
          ? formData.screenshots.map(s => (typeof s === 'string' ? s.trim() : '')).filter(Boolean)
          : [],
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
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pb-5 border-b border-white/10">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#6366F1]/15 text-[#6366F1] border border-[#6366F1]/30">
              <Film className="w-5 h-5" />
            </div>
            <span>Movies Management ({total})</span>
          </h2>
          <p className="text-xs text-white/50 mt-1">
            CRUD operations, stream sources, posters, metadata, and publishing controls
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsUniverseModalOpen(true)}
            className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#171B25] hover:bg-[#1C2230] text-[#EF4444] border border-[#EF4444]/30 text-xs font-bold transition-all hover:border-[#EF4444]/60 cursor-pointer shadow-sm"
            title="Manage Cinematic Universe and Franchise Bars (Marvel, DC, etc.)"
          >
            <Zap className="w-4 h-4 fill-current" />
            <span>Universe Bars</span>
          </button>

          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#6366F1] text-white text-xs font-bold shadow-[0_0_20px_rgba(99,102,241,0.3)] hover:bg-[#5255e2] transition-all active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Add Movie</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs & Search Toolbar */}
      <div className="space-y-3">
        {/* Status Filter Tabs (Hero Banner Spotlight / Published / Drafts) */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              setStatusFilter('all');
              searchParams.delete('featured');
              setSearchParams(searchParams, { replace: true });
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              statusFilter === 'all'
                ? 'bg-[#6366F1] text-white shadow-[0_0_15px_rgba(99,102,241,0.35)]'
                : 'bg-white/5 text-white/60 hover:text-white hover:bg-white/10'
            }`}
          >
            All Movies ({total})
          </button>

          <button
            onClick={() => {
              setStatusFilter('featured');
              searchParams.set('featured', 'true');
              setSearchParams(searchParams, { replace: true });
            }}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              statusFilter === 'featured'
                ? 'bg-[#D9A441] text-[#090B10] shadow-[0_0_15px_rgba(217,164,65,0.4)]'
                : 'bg-white/5 text-[#D9A441] hover:bg-[#D9A441]/15 border border-[#D9A441]/30'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 fill-current" />
            <span>Hero Banner Spotlight ({movies.filter(m => m.featured).length})</span>
          </button>

          <button
            onClick={() => {
              setStatusFilter('published');
              searchParams.delete('featured');
              setSearchParams(searchParams, { replace: true });
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              statusFilter === 'published'
                ? 'bg-emerald-500 text-white shadow-[0_0_15px_rgba(16,185,129,0.35)]'
                : 'bg-white/5 text-white/60 hover:text-white hover:bg-white/10'
            }`}
          >
            Published
          </button>

          <button
            onClick={() => {
              setStatusFilter('draft');
              searchParams.delete('featured');
              setSearchParams(searchParams, { replace: true });
            }}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              statusFilter === 'draft'
                ? 'bg-red-500 text-white shadow-[0_0_15px_rgba(239,68,68,0.35)]'
                : 'bg-white/5 text-white/60 hover:text-white hover:bg-white/10'
            }`}
          >
            Drafts
          </button>
        </div>

        {/* Search & Genre Select */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <form onSubmit={handleSearchSubmit} className="relative sm:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
            <input
              type="text"
              placeholder="Search movie title, director..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-white/40 focus:outline-none focus:border-[#6366F1] focus:bg-white/[0.07] transition-all"
            />
          </form>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={studioFilter}
              onChange={(e) => setStudioFilter(e.target.value)}
              className="px-3.5 py-2 rounded-xl bg-[#0B0E17] border border-white/10 text-xs text-white focus:outline-none focus:border-[#6366F1]"
            >
              <option value="All">All Studios</option>
              <option value="Walt Disney Pictures">Walt Disney</option>
              <option value="Warner Bros. Pictures">Warner Bros.</option>
              <option value="Universal Pictures">Universal</option>
              <option value="Sony Pictures">Sony Pictures</option>
              <option value="Paramount Pictures">Paramount</option>
              <option value="20th Century Studios">20th Century</option>
            </select>

            <select
              value={genreFilter}
              onChange={(e) => setGenreFilter(e.target.value)}
              className="px-3.5 py-2 rounded-xl bg-[#0B0E17] border border-white/10 text-xs text-white focus:outline-none focus:border-[#6366F1]"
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
        </div>
      </div>

      {/* Movies Table */}
      <div className="rounded-2xl border border-white/10 overflow-hidden bg-[#0A0D14]/90 backdrop-blur-xl shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-white/[0.03] border-b border-white/10 text-white/50 uppercase tracking-wider font-mono text-[11px]">
              <tr>
                <th className="py-3.5 px-4">Poster & Title</th>
                <th className="py-3.5 px-4">Genres</th>
                <th className="py-3.5 px-4">Year / Duration</th>
                <th className="py-3.5 px-4">Rating & Views</th>
                <th className="py-3.5 px-4">Hero Banner</th>
                <th className="py-3.5 px-4">Publish State</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {movies.length > 0 ? (
                movies.map((m) => (
                  <tr key={m._id} className="hover:bg-white/[0.03] transition-colors">
                    <td className="py-3.5 px-4 flex items-center gap-3">
                      <img
                        src={m.posterUrl}
                        alt={m.title}
                        className="w-10 h-14 object-cover rounded-xl bg-white/5 flex-shrink-0 border border-white/10 shadow"
                      />
                      <div>
                        <p className="font-bold text-white max-w-[220px] truncate">{m.title}</p>
                        <p className="text-[11px] text-white/50">{m.director}</p>
                        <span className="inline-block px-1.5 py-0.5 rounded text-[9px] font-mono font-semibold bg-white/5 text-[#D9A441] border border-white/10 mt-0.5">
                          {m.studio || 'Warner Bros.'}
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-white/70">
                      {Array.isArray(m.genres)
                        ? m.genres.slice(0, 2).join(', ')
                        : (typeof m.genres === 'string' ? m.genres : '—')}
                    </td>
                    <td className="py-3.5 px-4 text-white/50 font-mono">
                      {m.releaseYear} • {m.duration}
                    </td>
                    <td className="py-3.5 px-4 font-mono">
                      <span className="font-bold text-amber-400">{m.rating} ★</span>
                      <span className="text-white/40 block text-[10px]">{m.views?.toLocaleString()} views</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        onClick={() => handleToggleFeatured(m)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold font-mono transition-all cursor-pointer ${
                          m.featured
                            ? 'bg-[#D9A441]/20 text-[#D9A441] border border-[#D9A441]/40 shadow-[0_0_12px_rgba(217,164,65,0.25)] hover:bg-[#D9A441]/30'
                            : 'bg-white/5 text-white/40 border border-white/10 hover:text-white/70 hover:bg-white/10'
                        }`}
                        title={m.featured ? 'Featured on Hero Banner (Click to remove)' : 'Add to Hero Banner Carousel'}
                      >
                        <Sparkles className={`w-3 h-3 ${m.featured ? 'text-[#D9A441] fill-current' : 'text-white/40'}`} />
                        <span>{m.featured ? 'SPOTLIGHT' : 'STANDARD'}</span>
                      </button>
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        onClick={() => handleTogglePublish(m)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold font-mono transition-all cursor-pointer ${
                          m.isPublished
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                            : 'bg-red-500/15 text-red-400 border border-red-500/30'
                        }`}
                      >
                        {m.isPublished ? 'PUBLISHED' : 'DRAFT'}
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2 whitespace-nowrap">
                      {m.trailerUrl && (
                        <a
                          href={m.trailerUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-400 inline-flex items-center justify-center align-middle transition-colors"
                          title="Watch Trailer"
                        >
                          <Film className="w-3.5 h-3.5" />
                        </a>
                      )}
                      {m.downloadUrl && (
                        <a
                          href={m.downloadUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400 inline-flex items-center justify-center align-middle transition-colors"
                          title="Download Source Video"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </a>
                      )}
                      <button
                        onClick={() => handleOpenEdit(m)}
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-[#6366F1]/20 text-white/70 hover:text-[#6366F1] transition-colors"
                        title="Edit Movie"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(m._id)}
                        className="p-1.5 rounded-lg bg-red-500/15 text-red-400 hover:bg-red-500/25 transition-colors"
                        title="Delete Movie"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-white/40 font-mono">
                    {loading ? 'Loading catalog...' : 'No movies found.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Movie Modal (Clean Portaled Architecture) */}
      <GlassModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingMovie ? `Edit Movie: ${editingMovie.title}` : 'Add New Movie'}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          {/* Movie Title with IMDb Multi-Result Search Engine */}
          <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-2">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <label className="block text-xs font-bold text-white">Movie Title / IMDb Search</label>
                <span className="px-1.5 py-0.5 rounded bg-[#F5C518] text-black font-black text-[10px] tracking-tight shadow-sm select-none">
                  IMDb
                </span>
              </div>
              <div className="flex items-center gap-2">
                {candidates.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowCandidates(!showCandidates)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-white/90 hover:text-white font-bold text-xs transition-all cursor-pointer"
                  >
                    <span>{showCandidates ? 'Hide Results' : `View All Results (${candidates.length})`}</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleAutofill()}
                  disabled={autofillLoading || candidatesLoading || !formData.title.trim()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#F5C518] hover:bg-[#F5C518]/90 text-black font-extrabold text-xs transition-all shadow-md active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  title="Search IMDb & OMDb to show all matching titles"
                >
                  {candidatesLoading ? (
                    <>
                      <span className="w-3.5 h-3.5 rounded-full border-2 border-black border-t-transparent animate-spin" />
                      <span>Searching IMDb...</span>
                    </>
                  ) : autofillLoading ? (
                    <>
                      <span className="w-3.5 h-3.5 rounded-full border-2 border-black border-t-transparent animate-spin" />
                      <span>Loading Details...</span>
                    </>
                  ) : (
                    <>
                      <Search className="w-3.5 h-3.5 text-black stroke-[2.5]" />
                      <span>Search All Results</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="relative">
              <input
                type="text"
                required
                placeholder="Enter movie name (e.g. X-Men, Inception, Oppenheimer) or IMDb ID (tt0120903)..."
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAutofill(e.target.value);
                  }
                }}
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/40 border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#F5C518] focus:ring-1 focus:ring-[#F5C518]/50 transition-all pr-10"
              />
              <button
                type="button"
                onClick={() => handleAutofill()}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-white/40 hover:text-[#F5C518] transition-colors"
                title="Search"
              >
                <Search className="w-3.5 h-3.5" />
              </button>
            </div>

            <p className="text-[11px] text-white/50 flex items-center justify-between">
              <span>Type movie name (e.g. <strong>x-man</strong>), then click <strong>Search All Results</strong> to view and choose your film</span>
              <span className="text-[10px] font-mono text-white/40">Powered by IMDb & OMDb</span>
            </p>

            {autofillStatus && (
              <p className="text-[11px] font-bold text-emerald-400 pt-1 flex items-center gap-1.5 animate-fade-in">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                <span>{autofillStatus}</span>
              </p>
            )}

            {/* Interactive Search Results List */}
            {showCandidates && (
              <div className="mt-3 p-3 rounded-2xl bg-[#0B0E17]/95 border border-[#F5C518]/30 shadow-2xl space-y-2.5">
                <div className="flex items-center justify-between pb-2 border-b border-white/10 sticky top-0 bg-[#0B0E17]/95 backdrop-blur-md z-10">
                  <div className="flex items-center gap-2">
                    <Search className="w-3.5 h-3.5 text-[#F5C518]" />
                    <span className="text-xs font-bold text-white">
                      {candidatesLoading
                        ? 'Searching IMDb & OMDb for all matches...'
                        : `All Search Results (${candidates.length})`}
                    </span>
                    {!candidatesLoading && candidates.length > 0 && (
                      <span className="text-[10px] text-white/50 hidden sm:inline">
                        — Click any title to auto-fill
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowCandidates(false)}
                    className="text-[11px] text-white/50 hover:text-white px-2 py-0.5 rounded-lg hover:bg-white/10 transition-colors flex items-center gap-1"
                  >
                    <X className="w-3 h-3" />
                    <span>Close</span>
                  </button>
                </div>

                {candidatesLoading ? (
                  <div className="py-8 text-center text-xs text-white/70 flex flex-col items-center justify-center gap-2">
                    <span className="w-5 h-5 rounded-full border-2 border-[#F5C518] border-t-transparent animate-spin" />
                    <span>Finding all cinematic editions and franchise titles...</span>
                  </div>
                ) : candidates.length > 0 ? (
                  <div className="grid grid-cols-1 gap-2 max-h-72 overflow-y-auto pr-1 no-scrollbar">
                    {candidates.map((c) => (
                      <div
                        key={c.imdbId || c.title}
                        onClick={() => handleSelectCandidate(c)}
                        className={`group flex items-center gap-3 p-2.5 rounded-xl border transition-all cursor-pointer ${
                          selectedCandidateId === c.imdbId
                            ? 'bg-[#F5C518]/20 border-[#F5C518] shadow-[0_0_15px_rgba(245,197,24,0.2)]'
                            : 'bg-white/[0.04] hover:bg-white/[0.08] border-white/[0.08] hover:border-[#F5C518]/50'
                        }`}
                      >
                        {c.posterUrl ? (
                          <img
                            src={c.posterUrl}
                            alt={c.title}
                            className="w-11 h-16 object-cover rounded-lg bg-black/40 border border-white/10 flex-shrink-0 shadow-sm"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                        ) : (
                          <div className="w-11 h-16 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-white/30 flex-shrink-0">
                            <Film className="w-5 h-5 text-white/40" />
                          </div>
                        )}

                        <div className="flex-1 min-w-0 text-left">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h4 className="font-bold text-white text-xs sm:text-sm group-hover:text-[#F5C518] transition-colors truncate max-w-[280px]">
                              {c.title}
                            </h4>
                            {c.releaseYear && (
                              <span className="text-[11px] text-white/70 font-mono font-medium">
                                ({c.releaseYear})
                              </span>
                            )}
                            <span className="px-1.5 py-0.5 rounded bg-white/10 text-[9px] font-mono text-white/80 uppercase">
                              {c.type || 'Movie'}
                            </span>
                          </div>

                          {c.cast && (
                            <p className="text-[11px] text-white/60 truncate mt-1 font-sans">
                              {c.cast}
                            </p>
                          )}

                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[10px] font-mono text-[#F5C518] font-semibold">
                              {c.imdbId}
                            </span>
                            {c.director && (
                              <span className="text-[10px] text-white/40">
                                Dir: {c.director}
                              </span>
                            )}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSelectCandidate(c);
                          }}
                          disabled={autofillLoading && selectedCandidateId === c.imdbId}
                          className="px-3 py-1.5 rounded-lg bg-[#F5C518] hover:bg-[#F5C518]/90 text-black font-extrabold text-xs transition-all flex-shrink-0 shadow active:scale-95 disabled:opacity-50 cursor-pointer"
                        >
                          {autofillLoading && selectedCandidateId === c.imdbId ? (
                            <span className="w-3.5 h-3.5 rounded-full border-2 border-black border-t-transparent animate-spin inline-block" />
                          ) : (
                            'Select'
                          )}
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-6 text-center text-xs text-white/50">
                    No matching titles found on IMDb. Try a different title or keyword.
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Visual Artwork & Trailer Live Preview Card */}
          {(formData.posterUrl || formData.backdropUrl) && (
            <div className="flex items-center gap-3 p-2.5 rounded-2xl bg-white/[0.02] border border-white/[0.08] shadow-inner">
              {formData.posterUrl && (
                <img
                  src={formData.posterUrl}
                  alt="Poster preview"
                  className="w-11 h-16 object-cover rounded-xl border border-white/10 bg-black/40 shadow-sm flex-shrink-0"
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
              )}
              {formData.backdropUrl && (
                <img
                  src={formData.backdropUrl}
                  alt="Backdrop preview"
                  className="w-24 h-16 object-cover rounded-xl border border-white/10 bg-black/40 shadow-sm flex-shrink-0"
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
              )}
              <div className="min-w-0 flex-1 text-xs">
                <p className="font-bold text-white truncate">{formData.title || 'Movie Metadata Loaded'}</p>
                <p className="text-[11px] text-white/50 truncate mt-0.5">
                  {[formData.releaseYear, formData.duration, formData.genres].filter(Boolean).join(' • ')}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  {formData.rating && (
                    <span className="text-[10px] font-bold text-amber-400 flex items-center gap-1 bg-amber-400/10 px-1.5 py-0.5 rounded border border-amber-400/20">
                      <Star className="w-3 h-3 fill-amber-400" />
                      <span>{formData.rating}</span>
                      <span className="text-[9px] text-[#F5C518] font-black">IMDb</span>
                    </span>
                  )}
                  {formData.trailerUrl && (
                    <span className="text-[10px] font-mono text-[#39FF88] bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">
                      Trailer Linked
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-white/80 mb-1">Director</label>
              <input
                type="text"
                placeholder="Christopher Nolan"
                value={formData.director}
                onChange={(e) => setFormData({ ...formData, director: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#6366F1] focus:bg-white/[0.07] transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-white/80 mb-1">Cast (comma separated)</label>
              <input
                type="text"
                placeholder="Leonardo DiCaprio, Joseph Gordon-Levitt"
                value={formData.cast}
                onChange={(e) => setFormData({ ...formData, cast: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#6366F1] focus:bg-white/[0.07] transition-all"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-white/80 mb-1">Director Headshot Image URL</label>
              <input
                type="url"
                placeholder="https://... headshot URL"
                value={formData.directorImage || ''}
                onChange={(e) => setFormData({ ...formData, directorImage: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#6366F1] focus:bg-white/[0.07] transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-white/80 mb-1">Director Role / Designation</label>
              <input
                type="text"
                placeholder="Director & Writer"
                value={formData.directorRole || ''}
                onChange={(e) => setFormData({ ...formData, directorRole: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#6366F1] focus:bg-white/[0.07] transition-all"
              />
            </div>
          </div>

          {/* Cast & Crew Photos Preview Strip */}
          {(formData.directorImage || (formData.castMembers && formData.castMembers.length > 0)) && (
            <div className="p-3 rounded-2xl bg-white/[0.02] border border-white/10 space-y-2">
              <span className="text-[11px] font-bold text-white/70">Cast & Crew Photos Preview</span>
              <div className="flex items-center gap-3 overflow-x-auto pb-1">
                {formData.director && (
                  <div className="flex items-center gap-2 p-1.5 rounded-xl bg-white/5 border border-white/10 flex-shrink-0">
                    {formData.directorImage ? (
                      <img src={formData.directorImage} alt={formData.director} className="w-8 h-8 rounded-full object-cover object-top" />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-[#6366F1]/20 flex items-center justify-center text-[10px] font-bold text-[#6366F1]">Dir</div>
                    )}
                    <div className="text-[11px]">
                      <p className="font-bold text-white leading-tight">{formData.director}</p>
                      <p className="text-[9px] text-[#39FF88] font-mono">{formData.directorRole || 'Director'}</p>
                    </div>
                  </div>
                )}
                {formData.castMembers?.map((m, idx) => (
                  <div key={idx} className="flex items-center gap-2 p-1.5 rounded-xl bg-white/5 border border-white/10 flex-shrink-0">
                    {m.image ? (
                      <img src={m.image} alt={m.name} className="w-8 h-8 rounded-full object-cover object-top" />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-cyan-500/20 flex items-center justify-center text-[10px] font-bold text-cyan-400">Actor</div>
                    )}
                    <div className="text-[11px]">
                      <p className="font-bold text-white leading-tight">{m.name}</p>
                      <p className="text-[9px] text-cyan-400 font-mono">{m.character ? `${m.role} • ${m.character}` : (m.role || 'Cast')}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-white/80 mb-1">Release Year</label>
              <input
                type="number"
                value={formData.releaseYear}
                onChange={(e) => setFormData({ ...formData, releaseYear: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#6366F1] focus:bg-white/[0.07] transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-white/80 mb-1">Duration</label>
              <input
                type="text"
                placeholder="148 min"
                value={formData.duration}
                onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#6366F1] focus:bg-white/[0.07] transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-white/80 mb-1">Rating (1-10)</label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="10"
                value={formData.rating}
                onChange={(e) => setFormData({ ...formData, rating: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#6366F1] focus:bg-white/[0.07] transition-all"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-white/80 mb-1">Genres (comma separated)</label>
              <input
                type="text"
                placeholder="Action, Sci-Fi, Thriller"
                value={formData.genres}
                onChange={(e) => setFormData({ ...formData, genres: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#6366F1] focus:bg-white/[0.07] transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-white/80 mb-1 flex items-center justify-between">
                <span>Production Studio</span>
                <span className="text-[10px] text-[#D9A441] font-mono">Hubs & Collections</span>
              </label>
              <select
                value={formData.studio || 'Warner Bros. Pictures'}
                onChange={(e) => setFormData({ ...formData, studio: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0E17] border border-white/10 text-xs text-white focus:outline-none focus:border-[#6366F1] transition-all"
              >
                <option value="Walt Disney Pictures">Walt Disney Pictures (Disney / Marvel / Pixar)</option>
                <option value="Warner Bros. Pictures">Warner Bros. Pictures (WB / DC Studios)</option>
                <option value="Universal Pictures">Universal Pictures (Universal / DreamWorks)</option>
                <option value="Sony Pictures">Sony Pictures (Columbia / Spider-Verse)</option>
                <option value="Paramount Pictures">Paramount Pictures</option>
                <option value="20th Century Studios">20th Century Studios</option>
                <option value="A24">A24</option>
                <option value="Independent Studios">Independent / Other</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-white/80 mb-1">Poster Artwork URL</label>
              <input
                type="url"
                required
                value={formData.posterUrl}
                onChange={(e) => setFormData({ ...formData, posterUrl: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#6366F1] focus:bg-white/[0.07] transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-white/80 mb-1">Backdrop Image URL (1920x1080)</label>
              <input
                type="url"
                required
                value={formData.backdropUrl}
                onChange={(e) => setFormData({ ...formData, backdropUrl: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#6366F1] focus:bg-white/[0.07] transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/80 mb-1 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Film className="w-3.5 h-3.5 text-[#6366F1]" />
                <span>Official Trailer Video Link (YouTube / MP4)</span>
              </span>
              <span className="text-[10px] text-white/40 font-mono">YouTube URL or direct MP4</span>
            </label>
            <input
              type="url"
              placeholder="https://www.youtube.com/watch?v=..."
              value={formData.trailerUrl || ''}
              onChange={(e) => setFormData({ ...formData, trailerUrl: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#6366F1] focus:bg-white/[0.07] transition-all"
            />
          </div>

          {/* Movie Stills & Highlights (Screenshots Gallery) */}
          <div className="p-3.5 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Camera className="w-4 h-4 text-[#D9A441]" />
                <label className="text-xs font-bold text-white">Movie Stills & Highlights Gallery</label>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#D9A441]/15 text-[#D9A441] border border-[#D9A441]/30 font-bold">
                  {(formData.screenshots || []).length} Stills
                </span>
              </div>
              {formData.trailerUrl && (
                <button
                  type="button"
                  onClick={handleExtractTrailerStills}
                  className="text-[10px] font-bold text-[#D9A441] hover:underline flex items-center gap-1 cursor-pointer"
                  title="Generate stills from YouTube trailer"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>Auto-extract Trailer Stills</span>
                </button>
              )}
            </div>
            <p className="text-[11px] text-white/50">
              Official screenshots, cinematography frames, and preview stills displayed on the movie details page.
            </p>

            {/* Input to Add Still URL */}
            <div className="flex gap-2">
              <input
                type="url"
                placeholder="Paste still image URL (or multiple separated by comma)..."
                value={newStillUrl}
                onChange={(e) => setNewStillUrl(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddStill();
                  }
                }}
                className="flex-1 px-3.5 py-2 rounded-xl bg-black/40 border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#D9A441] transition-all font-mono"
              />
              <button
                type="button"
                onClick={handleAddStill}
                disabled={!newStillUrl.trim()}
                className="px-3.5 py-2 rounded-xl bg-[#D9A441] hover:bg-[#ECC266] text-[#090B10] text-xs font-bold transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer flex items-center gap-1 shadow-sm active:scale-95"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Still</span>
              </button>
            </div>

            {/* Live Stills Preview Grid */}
            {formData.screenshots && formData.screenshots.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 pt-1">
                {formData.screenshots.map((url, idx) => (
                  <div
                    key={idx}
                    className="group relative aspect-video rounded-xl overflow-hidden bg-black/50 border border-white/10 hover:border-[#D9A441]/50 transition-all shadow"
                  >
                    <img
                      src={url}
                      alt={`Still #${idx + 1}`}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      onError={(e) => {
                        e.target.src = 'https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=600&q=80';
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-start justify-between p-1.5">
                      <span className="text-[9px] font-mono font-bold text-white/90 bg-black/60 px-1.5 py-0.5 rounded">
                        #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveStill(idx)}
                        className="p-1 rounded-md bg-red-500/80 hover:bg-red-500 text-white transition-colors cursor-pointer"
                        title="Remove still"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                    <div className="absolute bottom-1 left-1.5 text-[9px] font-mono text-white/70 bg-black/70 px-1 rounded truncate max-w-[90%]">
                      Still #{idx + 1}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-4 px-3 rounded-xl border border-dashed border-white/15 bg-white/[0.01]">
                <Camera className="w-6 h-6 text-white/20 mx-auto mb-1" />
                <p className="text-[11px] text-white/40">No custom stills added yet.</p>
                <p className="text-[10px] text-white/30">Paste an image URL above or click "Auto-extract Trailer Stills".</p>
              </div>
            )}
          </div>

          {/* Download Video Link (Important) */}
          <div className="p-3.5 rounded-2xl bg-[#39FF88]/[0.06] border border-[#39FF88]/30 space-y-1.5 shadow-[0_0_20px_rgba(57,255,136,0.06)]">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-white flex items-center gap-2">
                <Download className="w-4 h-4 text-[#39FF88]" />
                <span>Download Video Link</span>
              </label>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#39FF88]/20 text-[#39FF88] border border-[#39FF88]/40">
                Important
              </span>
            </div>
            <p className="text-[11px] text-white/50">
              Direct video download link for users. Also used for stream playback if the optional stream URL is omitted.
            </p>
            <input
              type="url"
              placeholder="https://example.com/movie-download.mp4 or direct MP4/stream URL"
              value={formData.downloadUrl || ''}
              onChange={(e) => setFormData({ ...formData, downloadUrl: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-[#39FF88]/40 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#39FF88] focus:ring-1 focus:ring-[#39FF88] transition-all font-mono"
            />
          </div>

          {/* Authorized Stream Video URL (Optional) */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold text-white/80">Authorized Stream / Embed Video URL (e.g. Onestream, MP4, HLS)</label>
              <span className="text-[10px] text-cyan-400 font-mono">Embed & Direct Stream</span>
            </div>
            <input
              type="url"
              placeholder="https://play.onestream.today/stream/page/... or direct MP4/HLS stream URL"
              value={formData.videoUrl || ''}
              onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#6366F1] focus:bg-white/[0.07] transition-all font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/80 mb-1">Synopsis / Description</label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#6366F1] focus:bg-white/[0.07] transition-all"
            />
          </div>

          <div className="flex items-center gap-6 pt-1">
            <label className="flex items-center gap-2 cursor-pointer text-xs text-white select-none">
              <input
                type="checkbox"
                checked={formData.isPublished}
                onChange={(e) => setFormData({ ...formData, isPublished: e.target.checked })}
                className="rounded border-white/20 bg-black text-[#6366F1] focus:ring-0"
              />
              <span>Published Immediately</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer text-xs text-white select-none">
              <input
                type="checkbox"
                checked={formData.featured}
                onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                className="rounded border-white/20 bg-black text-[#6366F1] focus:ring-0"
              />
              <span>Featured Spotlight</span>
            </label>
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-white/10">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-xs font-semibold text-white/80 hover:text-white transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={actionLoading}
              className="px-5 py-2.5 rounded-xl bg-[#6366F1] hover:bg-[#5255e2] text-white text-xs font-bold shadow-[0_0_20px_rgba(99,102,241,0.3)] transition-all flex items-center gap-1.5"
            >
              <span>{actionLoading ? 'Saving...' : 'Save Movie'}</span>
            </button>
          </div>
        </form>
      </GlassModal>

      {/* Cinematic Universe Bars Manager Modal */}
      <AdminUniverseModal
        isOpen={isUniverseModalOpen}
        onClose={() => setIsUniverseModalOpen(false)}
        onUpdated={fetchMovies}
      />
    </div>
  );
};

export default AdminMovies;
