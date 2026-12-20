import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Tv, Plus, Edit, Trash2, Search, CheckCircle, Layers, Download, ExternalLink, Play, Film, Sparkles } from 'lucide-react';
import API from '../../services/api';
import AdminConfirmModal, { AdminToast } from '../../components/admin/AdminConfirmModal';
import SectorPageControl from './SectorPageControl';
import { getGoogleDriveFileId, isGoogleDriveFolderUrl, toGoogleDriveDownloadUrl, toGoogleDrivePreviewUrl } from '../../utils/url';
import GlassModal from '../../components/common/GlassModal';
import GlassButton from '../../components/common/GlassButton';

const AdminAnime = () => {
  const [animes, setAnimes] = useState([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  const [viewMode, setViewMode] = useState(() => (searchParams.get('tab') === 'page-control' ? 'page-control' : 'catalog'));

  useEffect(() => {
    if (searchParams.get('create') === 'true') {
      handleOpenAdd();
      searchParams.delete('create');
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams]);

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
    trailerUrl: '',
    rating: 8.8,
    isPublished: true,
    featured: false
  });
  const [actionLoading, setActionLoading] = useState(false);
  const [autofillLoading, setAutofillLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const showToast = (text, type = 'success') => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 3200);
  };
  const [autofillStatus, setAutofillStatus] = useState('');
  const [candidates, setCandidates] = useState([]);
  const [showCandidates, setShowCandidates] = useState(false);

  const applyAnimeCandidate = (d) => {
    setFormData(prev => ({
      ...prev,
      title: d.title || prev.title,
      altTitle: d.altTitle || prev.altTitle,
      status: d.status || prev.status,
      totalEpisodes: d.totalEpisodes || prev.totalEpisodes,
      rating: d.rating || prev.rating,
      genres: d.genres || prev.genres,
      posterUrl: d.posterUrl || prev.posterUrl,
      backdropUrl: d.backdropUrl || prev.backdropUrl,
      trailerUrl: d.trailerUrl || prev.trailerUrl,
      synopsis: d.synopsis || prev.synopsis,
      releaseYear: d.releaseYear || prev.releaseYear
    }));
    setShowCandidates(false);
    setAutofillStatus(`Auto-filled details for "${d.title}"!`);
    setTimeout(() => setAutofillStatus(''), 4500);
  };

  // 1-Click Anime Auto-Fill & Multi-Result Search Engine
  const handleAutofill = async (customTitle) => {
    const query = (customTitle || formData.title || '').trim();
    if (!query) {
      showToast('Please enter an anime title first (e.g. Demon Slayer, Solo Leveling, Attack on Titan, Naruto)', 'error');
      return;
    }

    setAutofillLoading(true);
    setAutofillStatus('');
    setCandidates([]);
    setShowCandidates(false);
    try {
      const candRes = await API.get(`/anime/search-candidates?title=${encodeURIComponent(query)}`);
      const list = candRes.data?.data || [];
      if (list.length > 1) {
        setCandidates(list);
        setShowCandidates(true);
        setAutofillStatus(`Found ${list.length} matching anime results. Select one below!`);
      } else if (list.length === 1) {
        applyAnimeCandidate(list[0]);
      } else {
        const res = await API.get(`/anime/autofill?title=${encodeURIComponent(query)}`);
        if (res.data?.success && res.data?.data) {
          applyAnimeCandidate(res.data.data);
        }
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not find details for this anime title. Please enter details manually.', 'error');
    } finally {
      setAutofillLoading(false);
    }
  };

  // Episode Manager Modal
  const [isEpisodesModalOpen, setIsEpisodesModalOpen] = useState(false);
  const [episodesAnime, setEpisodesAnime] = useState(null);
  const [episodesList, setEpisodesList] = useState([]);
  const [episodesSaving, setEpisodesSaving] = useState(false);
  const [episodesAutofillLoading, setEpisodesAutofillLoading] = useState(false);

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
    setAutofillStatus('');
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
      trailerUrl: '',
      rating: 8.8,
      isPublished: true,
      featured: false
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (anime) => {
    setEditingAnime(anime);
    setAutofillStatus('');
    setFormData({
      ...anime,
      trailerUrl: anime.trailerUrl || '',
      genres: Array.isArray(anime.genres) ? anime.genres.join(', ') : anime.genres,
      episodeUrl: anime.episodeUrl || anime.seasons?.[0]?.episodes?.[0]?.videoUrl || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
      downloadUrl: anime.downloadUrl || anime.seasons?.[0]?.episodes?.[0]?.downloadUrl || ''
    });
    setIsModalOpen(true);
  };

  const handleOpenEpisodesModal = (anime) => {
    setEpisodesAnime(anime);
    const existing = anime.seasons?.[0]?.episodes || [];
    if (existing.length > 0) {
      setEpisodesList(existing.map((ep) => ({ ...ep })));
    } else {
      const count = parseInt(anime.totalEpisodes) || 12;
      const list = [];
      for (let i = 1; i <= count; i++) {
        list.push({
          episodeNumber: i,
          title: `Episode ${i}`,
          duration: '24 min',
          durationMinutes: 24,
          videoUrl: anime.episodeUrl || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
          downloadUrl: anime.downloadUrl || '',
          thumbnail: anime.backdropUrl || '',
          synopsis: `Episode ${i} of ${anime.title}`
        });
      }
      setEpisodesList(list);
    }
    setIsEpisodesModalOpen(true);
  };

  const handleAddEpisode = () => {
    const nextNum = (episodesList.length > 0 ? Math.max(...episodesList.map((e) => e.episodeNumber || 0)) : 0) + 1;
    setEpisodesList([
      ...episodesList,
      {
        episodeNumber: nextNum,
        title: `Episode ${nextNum}`,
        duration: '24 min',
        durationMinutes: 24,
        videoUrl: episodesAnime?.episodeUrl || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
        downloadUrl: episodesAnime?.downloadUrl || '',
        thumbnail: episodesAnime?.backdropUrl || '',
        synopsis: `Episode ${nextNum} of ${episodesAnime?.title || 'Anime'}`
      }
    ]);
  };

  const handleBatchGenerate = async (count) => {
    const num = parseInt(count, 10) || 12;
    setEpisodesAutofillLoading(true);
    let fetchedMap = new Map();
    try {
      if (episodesAnime?.title) {
        const res = await API.get(
          `/anime/episodes-metadata?title=${encodeURIComponent(episodesAnime.title)}&count=${num}`
        );
        const rows = res.data?.data || [];
        rows.forEach((row) => {
          fetchedMap.set(Number(row.episodeNumber), row);
        });
      }
    } catch (err) {
      // Fallback gracefully to numbered titles if external API times out
    } finally {
      setEpisodesAutofillLoading(false);
    }

    const existingMap = new Map(
      (episodesList || []).map((ep) => [Number(ep.episodeNumber), ep])
    );

    const list = [];
    for (let i = 1; i <= num; i++) {
      const existing = existingMap.get(i);
      const fetched = fetchedMap.get(i);
      const durationMin = fetched?.durationMinutes || existing?.durationMinutes || 24;
      list.push({
        episodeNumber: i,
        title: fetched?.title || existing?.title || `Episode ${i}`,
        duration: existing?.duration || `${durationMin} min`,
        durationMinutes: durationMin,
        videoUrl: existing?.videoUrl || episodesAnime?.episodeUrl || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/TearsOfSteel.mp4',
        downloadUrl: existing?.downloadUrl || episodesAnime?.downloadUrl || '',
        thumbnail: existing?.thumbnail || episodesAnime?.backdropUrl || '',
        synopsis: fetched?.synopsis || existing?.synopsis || `Episode ${i} of ${episodesAnime?.title || 'Anime'}`
      });
    }
    setEpisodesList(list);
    if (fetchedMap.size > 0) {
      showToast(`Auto-filled ${fetchedMap.size} episode names from anime database!`);
    } else {
      showToast(`Generated ${num} episodes (database titles unavailable for this title)`, 'error');
    }
  };

  const handleUpdateEpisode = (index, field, value) => {
    const updated = [...episodesList];
    updated[index] = { ...updated[index], [field]: value };
    setEpisodesList(updated);
  };

  const handleRemoveEpisode = (index) => {
    const updated = episodesList.filter((_, i) => i !== index);
    setEpisodesList(updated);
  };

  const handleSaveEpisodes = async () => {
    if (!episodesAnime) return;
    setEpisodesSaving(true);
    try {
      const payload = {
        totalEpisodes: episodesList.length,
        seasons: [
          {
            seasonNumber: 1,
            title: 'Season 1',
            episodes: episodesList
          }
        ]
      };
      const res = await API.put(`/anime/${episodesAnime._id}`, payload);
      if (res.data.success) {
        setIsEpisodesModalOpen(false);
        fetchAnime();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save episodes', 'error');
    } finally {
      setEpisodesSaving(false);
    }
  };

  const handleTogglePublish = async (anime) => {
    try {
      await API.put(`/anime/${anime._id}`, { isPublished: !anime.isPublished });
      showToast(`${anime.title} ${anime.isPublished ? 'unpublished' : 'published'}`);
      fetchAnime();
    } catch (err) {
      showToast('Could not update status', 'error');
    }
  };

  const handleDelete = (id) => {
    setConfirmDeleteId(id);
  };

  const confirmDelete = async () => {
    if (!confirmDeleteId) return;
    try {
      await API.delete(`/anime/${confirmDeleteId}`);
      showToast('Anime series deleted');
      setConfirmDeleteId(null);
      fetchAnime();
    } catch (err) {
      showToast('Delete failed', 'error');
      setConfirmDeleteId(null);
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
      showToast(editingAnime ? 'Anime updated' : 'Anime created');
      fetchAnime();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save anime', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminToast toast={toast} />
      <AdminConfirmModal
        isOpen={!!confirmDeleteId}
        title="Delete Anime Series"
        message="Are you sure you want to delete this anime series?"
        confirmText="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setConfirmDeleteId(null)}
      />
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pb-5 border-b border-white/10">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#F43F5E]/15 text-[#F43F5E] border border-[#F43F5E]/30">
              <Tv className="w-5 h-5" />
            </div>
            <span>Anime Management ({total})</span>
          </h2>
          <p className="text-xs text-white/50 mt-1">Serialized Japanese animation records, episode seasons, and broadcast statuses</p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#F43F5E] text-white text-xs font-bold shadow-[0_0_20px_rgba(244,63,94,0.3)] hover:bg-[#e12d4d] transition-all active:scale-95"
        >
          <Plus className="w-4 h-4" />
          <span>Add Anime</span>
        </button>
      </div>

      <div className="flex items-center gap-2 border-b border-white/10 pb-3">
        <button
          type="button"
          onClick={() => {
            setViewMode('catalog');
            searchParams.delete('tab');
            setSearchParams(searchParams, { replace: true });
          }}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            viewMode === 'catalog'
              ? 'bg-[#F43F5E] text-white shadow-[0_0_15px_rgba(244,63,94,0.35)]'
              : 'bg-white/5 text-white/60 hover:text-white hover:bg-white/10'
          }`}
        >
          Catalog Manager ({total})
        </button>
        <button
          type="button"
          onClick={() => {
            setViewMode('page-control');
            searchParams.set('tab', 'page-control');
            setSearchParams(searchParams, { replace: true });
          }}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            viewMode === 'page-control'
              ? 'bg-[#F43F5E] text-white shadow-[0_0_15px_rgba(244,63,94,0.35)]'
              : 'bg-white/5 text-white/60 hover:text-white hover:bg-white/10'
          }`}
        >
          Anime Page Control (Banners, Spotlights & Genres)
        </button>
      </div>

      {viewMode === 'page-control' ? (
        <SectorPageControl sector="anime" embedded />
      ) : (
        <>
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <form onSubmit={handleSearchSubmit} className="relative sm:w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/60" />
          <input
            type="text"
            placeholder="Search anime title or romaji..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 rounded-xl pl-10 pr-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-white/40 focus:outline-none focus:border-[#F43F5E] focus:bg-white/[0.07] transition-all"
          />
        </form>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-1.5 rounded-xl px-3.5 py-2 rounded-xl bg-[#0B0E17] border border-white/10 text-xs text-white focus:outline-none focus:border-[#F43F5E]"
        >
          <option value="All">All Statuses</option>
          <option value="Ongoing">Ongoing</option>
          <option value="Completed">Completed</option>
          <option value="Upcoming">Upcoming</option>
        </select>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-white/10 overflow-hidden bg-[#0A0D14]/90 backdrop-blur-xl shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-white/[0.03] border-b border-white/10 text-white/50 uppercase tracking-wider font-mono text-[11px]">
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
                      <p className="text-[11px] text-white/50">
                        {Array.isArray(a.genres)
                          ? a.genres.slice(0, 2).join(', ')
                          : (typeof a.genres === 'string' ? a.genres : '—')}
                      </p>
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
                  <td className="py-3 px-4 text-right space-x-1.5 whitespace-nowrap">
                    <button
                      onClick={() => handleOpenEpisodesModal(a)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#39FF88]/15 hover:bg-[#39FF88]/25 text-[#39FF88] text-[11px] font-bold border border-[#39FF88]/30 transition-all shadow-sm"
                      title="Manage Multiple Episodes and Download Links"
                    >
                      <Layers className="w-3.5 h-3.5" />
                      <span>Episodes ({a.seasons?.[0]?.episodes?.length || a.totalEpisodes || 0})</span>
                    </button>
                    {a.trailerUrl && (
                      <a
                        href={a.trailerUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex p-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-400 transition-colors"
                        title="Watch Official Trailer on YouTube/Source"
                      >
                        <Film className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {a.downloadUrl && (
                      <a
                        href={a.downloadUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-[#39FF88] transition-colors"
                        title="Download Anime / Episodes"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </a>
                    )}
                    <button
                      onClick={() => handleOpenEdit(a)}
                      className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white"
                      title="Edit Anime Details"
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
        </>
      )}

      {/* Modal */}
      <GlassModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingAnime ? `Edit Anime: ${editingAnime.title}` : 'Add New Anime Series'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          {/* Anime Title with 1-Click Auto Fill */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-semibold text-white/80">Anime Title (English)</label>
              <button
                type="button"
                onClick={() => handleAutofill()}
                disabled={autofillLoading || !formData.title.trim()}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#F43F5E]/15 hover:bg-[#F43F5E]/25 text-[#F43F5E] hover:text-white border border-[#F43F5E]/40 text-xs font-bold transition-all shadow-sm active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                title="Auto-fill Romaji Title, Status, Episodes, Rating, Genres, Poster, Backdrop, Trailer, and Synopsis from title"
              >
                {autofillLoading ? (
                  <>
                    <span className="w-3 h-3 rounded-full border-2 border-rose-400 border-t-transparent animate-spin" />
                    <span>Auto-filling Anime...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5 text-[#F43F5E]" />
                    <span>✨ Auto Fill Details</span>
                  </>
                )}
              </button>
            </div>
            <div className="relative">
              <input
                type="text"
                required
                placeholder="e.g. Demon Slayer, Solo Leveling, Attack on Titan, Jujutsu Kaisen, One Piece..."
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !formData.altTitle) {
                    e.preventDefault();
                    handleAutofill(e.target.value);
                  }
                }}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#F43F5E] focus:bg-white/[0.07] transition-all"
              />
            </div>
            {autofillStatus && (
              <p className="text-[11px] font-bold text-emerald-400 mt-1.5 flex items-center gap-1.5 animate-fade-in">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                <span>{autofillStatus}</span>
              </p>
            )}

            {/* Multi-Result Anime Search Dropdown */}
            {showCandidates && candidates.length > 0 && (
              <div className="mt-2.5 p-2 rounded-2xl bg-[#0B0E17] border border-[#F43F5E]/35 shadow-2xl space-y-1.5 max-h-64 overflow-y-auto">
                <div className="flex items-center justify-between px-2 py-1 text-[10px] font-mono uppercase tracking-wider text-white/60 border-b border-white/10">
                  <span>All Matching Results ({candidates.length})</span>
                  <button
                    type="button"
                    onClick={() => setShowCandidates(false)}
                    className="text-white/60 hover:text-white cursor-pointer"
                  >
                    Close
                  </button>
                </div>
                {candidates.map((cand) => (
                  <button
                    key={cand.id}
                    type="button"
                    onClick={() => applyAnimeCandidate(cand)}
                    className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-[#F43F5E]/15 border border-transparent hover:border-[#F43F5E]/30 text-left transition-all cursor-pointer"
                  >
                    {cand.posterUrl ? (
                      <img
                        src={cand.posterUrl}
                        alt={cand.title}
                        referrerPolicy="no-referrer"
                        className="w-10 h-14 object-cover rounded-lg flex-shrink-0 bg-black/50"
                      />
                    ) : (
                      <div className="w-10 h-14 rounded-lg bg-white/5 flex items-center justify-center flex-shrink-0">
                        <Tv className="w-4 h-4 text-white/40" />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-white truncate">{cand.title}</p>
                      {cand.altTitle && (
                        <p className="text-[11px] text-white/60 truncate">{cand.altTitle}</p>
                      )}
                      <div className="flex items-center gap-2 text-[10px] font-mono text-white/60 mt-0.5">
                        <span>{cand.releaseYear}</span>
                        <span>•</span>
                        <span>{cand.totalEpisodes} Eps</span>
                        <span>•</span>
                        <span className="text-[#F43F5E]">{cand.status}</span>
                        <span>•</span>
                        <span className="text-amber-300">★ {cand.rating}</span>
                      </div>
                    </div>
                  </button>
                ))}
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
                <div className="relative w-28 h-16 rounded-xl overflow-hidden border border-white/10 bg-black/40 flex-shrink-0">
                  <img
                    src={formData.backdropUrl}
                    alt="Backdrop preview"
                    className="w-full h-full object-cover"
                    onError={(e) => { e.target.style.display = 'none'; }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-1">
                    <span className="text-[9px] text-white/70 font-mono">1080p Art</span>
                  </div>
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-[#F43F5E]/20 text-[#F43F5E] border border-[#F43F5E]/30 uppercase">
                    {formData.status || 'Ongoing'}
                  </span>
                  <span className="text-[10px] font-semibold text-white/50">
                    {formData.totalEpisodes || 12} Episodes
                  </span>
                  <span className="text-[10px] font-bold text-amber-400">
                    ★ {formData.rating || 8.8}
                  </span>
                </div>
                <p className="text-xs font-semibold text-white truncate mt-0.5">
                  {formData.title || 'Live Anime Preview'}
                </p>
                <p className="text-[10px] text-white/50 truncate">
                  {formData.altTitle || formData.genres || 'No alternative title specified'}
                </p>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1">Alternative Title (Romaji)</label>
            <input
              type="text"
              value={formData.altTitle}
              onChange={(e) => setFormData({ ...formData, altTitle: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#F43F5E] focus:bg-white/[0.07] transition-all"
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1">Status</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0E17] border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#F43F5E] transition-all"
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
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#F43F5E] focus:bg-white/[0.07] transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1">Rating</label>
              <input
                type="number"
                step="0.1"
                value={formData.rating}
                onChange={(e) => setFormData({ ...formData, rating: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#F43F5E] focus:bg-white/[0.07] transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1">Genres</label>
            <input
              type="text"
              value={formData.genres}
              onChange={(e) => setFormData({ ...formData, genres: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#F43F5E] focus:bg-white/[0.07] transition-all"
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
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#F43F5E] focus:bg-white/[0.07] transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1">Backdrop Image URL (1920x1080)</label>
              <input
                type="url"
                required
                value={formData.backdropUrl}
                onChange={(e) => setFormData({ ...formData, backdropUrl: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#F43F5E] focus:bg-white/[0.07] transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Film className="w-3.5 h-3.5 text-[#39FF88]" />
                <span>Official Trailer Video Link (YouTube / MP4)</span>
              </span>
              <span className="text-[10px] text-white/60 font-mono">YouTube URL or direct video stream</span>
            </label>
            <input
              type="url"
              placeholder="https://www.youtube.com/watch?v=..."
              value={formData.trailerUrl || ''}
              onChange={(e) => setFormData({ ...formData, trailerUrl: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#F43F5E] focus:bg-white/[0.07] transition-all focus:border-[#39FF88]"
            />
          </div>

          {/* Download Video Link / Google Drive Link (Important) */}
          <div className="p-3.5 rounded-2xl bg-[#39FF88]/[0.06] border border-[#39FF88]/30 space-y-2 shadow-[0_0_20px_rgba(57,255,136,0.06)]">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-white flex items-center gap-2">
                <Download className="w-4 h-4 text-[#39FF88]" />
                <span>Download Video / Google Drive Link</span>
              </label>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-[#39FF88]/20 text-[#39FF88] border border-[#39FF88]/40">
                Drive & Direct MP4
              </span>
            </div>
            <p className="text-[11px] text-white/60">
              Paste a Google Drive share link (file or folder) or direct `.mp4` URL for fast downloads & streaming.
            </p>
            <input
              type="url"
              value={formData.downloadUrl || ''}
              onChange={(e) => setFormData({ ...formData, downloadUrl: e.target.value })}
              placeholder="https://drive.google.com/file/d/.../view?usp=sharing or https://.../episode.mp4"
              className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-[#39FF88]/40 text-xs text-white placeholder-white/40 focus:outline-none focus:border-[#39FF88] focus:ring-1 focus:ring-[#39FF88] transition-all font-mono"
            />
            {(getGoogleDriveFileId(formData.downloadUrl) || isGoogleDriveFolderUrl(formData.downloadUrl)) && (
              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span className="text-[10px] font-mono font-bold text-[#39FF88]">
                  ✓ {isGoogleDriveFolderUrl(formData.downloadUrl) ? 'Google Drive Folder Detected' : 'Google Drive File Detected (Auto-converts for Stream & Direct Download)'}
                </span>
                {getGoogleDriveFileId(formData.downloadUrl) && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setFormData((prev) => ({
                        ...prev,
                        downloadUrl: toGoogleDriveDownloadUrl(prev.downloadUrl)
                      }))}
                      className="px-2 py-1 rounded-lg bg-[#39FF88]/15 hover:bg-[#39FF88]/25 border border-[#39FF88]/30 text-[10px] font-bold text-[#39FF88] cursor-pointer"
                    >
                      Convert to Direct Download
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData((prev) => ({
                        ...prev,
                        episodeUrl: toGoogleDrivePreviewUrl(prev.downloadUrl)
                      }))}
                      className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-[10px] font-bold text-white cursor-pointer"
                    >
                      Use as Stream Link
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Authorized Stream / Embed Video URL (Optional) */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold text-white/80">Authorized Stream / Embed Video URL (e.g. Onestream, MP4, HLS)</label>
              <span className="text-[10px] text-cyan-400 font-mono">Embed & Direct Stream</span>
            </div>
            <input
              type="url"
              value={formData.episodeUrl || ''}
              onChange={(e) => setFormData({ ...formData, episodeUrl: e.target.value })}
              placeholder="https://play.onestream.today/stream/page/... or direct MP4/HLS stream URL"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-white/40 focus:outline-none focus:border-[#F43F5E] focus:bg-white/[0.07] transition-all font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1">Synopsis</label>
            <textarea
              rows={3}
              value={formData.synopsis}
              onChange={(e) => setFormData({ ...formData, synopsis: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#F43F5E] focus:bg-white/[0.07] transition-all"
            />
          </div>

          {editingAnime && (
            <div className="p-3 rounded-xl bg-white/[0.04] border border-white/20/30 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-white">Multiple Episodes Breakdown</p>
                <p className="text-[10px] text-white/50">Manage individual titles, stream sources, and direct download links for all episodes</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsModalOpen(false);
                  handleOpenEpisodesModal(editingAnime);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#39FF88] text-black text-xs font-bold shadow hover:bg-[#52ff97] transition-all"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Open Episode Manager</span>
              </button>
            </div>
          )}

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
              Save Anime
            </GlassButton>
          </div>
        </form>
      </GlassModal>

      {/* EPISODE MANAGER MODAL */}
      <GlassModal
        isOpen={isEpisodesModalOpen}
        onClose={() => setIsEpisodesModalOpen(false)}
        title={`Episode Manager — ${episodesAnime?.title || 'Anime Series'}`}
      >
        <div className="space-y-4 max-h-[75vh] flex flex-col">
          {/* Header Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-white/[0.04] border border-white/20/25 flex-shrink-0">
            <div>
              <div className="text-xs font-bold text-white flex items-center gap-2">
                <span className="text-[#39FF88] font-bold">{episodesList.length}</span>
                <span>Episodes Registered</span>
              </div>
              <p className="text-[11px] text-white/50">Configure stream links and direct download buttons for each episode</p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={episodesAutofillLoading}
                onClick={() => handleBatchGenerate(Math.max(episodesList.length, episodesAnime?.totalEpisodes || 12))}
                className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-white/80 hover:text-white text-xs font-medium border border-white/10 transition-colors disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
                title="Fetch canonical episode names from anime database and preserve existing links"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#F43F5E]" />
                <span>
                  {episodesAutofillLoading
                    ? 'Fetching Names...'
                    : `Auto-Fill ${Math.max(episodesList.length, episodesAnime?.totalEpisodes || 12)} Eps Names`}
                </span>
              </button>
              <button
                type="button"
                onClick={handleAddEpisode}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#39FF88] text-black text-xs font-bold shadow hover:bg-[#52ff97] transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Episode</span>
              </button>
            </div>
          </div>

          {/* Episode List Scroll Container */}
          <div className="space-y-3 overflow-y-auto pr-1 flex-1 min-h-[220px]">
            {episodesList.length === 0 ? (
              <div className="text-center py-10 text-white/60 text-xs">
                No episodes yet. Click "+ Add Episode" or "Auto-Fill Episodes" above.
              </div>
            ) : (
              episodesList.map((ep, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-black/60 border border-white/20/30 space-y-2.5 hover:border-[#39FF88]/50 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-[#39FF88]/20 text-[#39FF88] text-[11px] font-mono font-bold">
                        EP {ep.episodeNumber || idx + 1}
                      </span>
                      <input
                        type="text"
                        value={ep.title || ''}
                        onChange={(e) => handleUpdateEpisode(idx, 'title', e.target.value)}
                        placeholder="Episode Title (e.g. Awakening)"
                        className="px-2.5 py-1 rounded-lg bg-black border border-white/20/30 text-xs text-white font-semibold focus:outline-none focus:border-[#39FF88] w-48 sm:w-64"
                      />
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={ep.duration || '24 min'}
                        onChange={(e) => handleUpdateEpisode(idx, 'duration', e.target.value)}
                        placeholder="24 min"
                        className="px-2 py-1 rounded-lg bg-black border border-white/20/30 text-[11px] text-white/80 font-mono focus:outline-none focus:border-[#39FF88] w-20 text-center"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveEpisode(idx)}
                        className="p-1 rounded-lg text-red-400 hover:bg-red-500/20 transition-colors"
                        title="Delete Episode"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <div>
                      <label className="block text-[10px] text-white/70 mb-0.5 flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1 truncate">
                          <Play className="w-3 h-3 text-cyan-400 flex-shrink-0" />
                          <span className="truncate">Authorized Stream / Embed URL</span>
                        </span>
                        <span className="flex items-center gap-2 flex-shrink-0">
                          <span className="text-[9px] text-cyan-400 font-mono">Embed & Direct Stream</span>
                          {ep.videoUrl && (
                            <a
                              href={ep.videoUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[#39FF88] hover:underline flex items-center gap-0.5"
                            >
                              <span>test</span>
                              <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                          )}
                        </span>
                      </label>
                      <input
                        type="url"
                        value={ep.videoUrl || ''}
                        onChange={(e) => handleUpdateEpisode(idx, 'videoUrl', e.target.value)}
                        placeholder="https://play.onestream.today/stream/page/... or MP4/HLS"
                        className="w-full px-2.5 py-1.5 rounded-lg bg-black border border-white/20/30 text-[11px] text-white font-mono focus:outline-none focus:border-cyan-400"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] text-white/50 mb-0.5 flex items-center justify-between">
                        <span className="flex items-center gap-1">
                          <Download className="w-3 h-3 text-[#39FF88]" />
                          <span>Direct Download Link</span>
                        </span>
                        {ep.downloadUrl && (
                          <a
                            href={ep.downloadUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#39FF88] hover:underline flex items-center gap-0.5"
                          >
                            <span>download</span>
                            <Download className="w-2.5 h-2.5" />
                          </a>
                        )}
                      </label>
                      <input
                        type="url"
                        value={ep.downloadUrl || ''}
                        onChange={(e) => handleUpdateEpisode(idx, 'downloadUrl', e.target.value)}
                        placeholder="https://.../download.mp4"
                        className="w-full px-2.5 py-1.5 rounded-lg bg-black border border-white/20/30 text-[11px] text-white focus:outline-none focus:border-[#39FF88]"
                      />
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer Controls */}
          <div className="flex items-center justify-between pt-3 border-t border-white/20/25 flex-shrink-0">
            <span className="text-xs text-white/50 font-mono">
              Total: {episodesList.length} episodes configured
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setIsEpisodesModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-white/10 text-xs font-semibold text-white hover:bg-white/15"
              >
                Cancel
              </button>
              <GlassButton
                onClick={handleSaveEpisodes}
                loading={episodesSaving}
                size="sm"
              >
                Save All Episodes
              </GlassButton>
            </div>
          </div>
        </div>
      </GlassModal>
    </div>
  );
};

export default AdminAnime;
