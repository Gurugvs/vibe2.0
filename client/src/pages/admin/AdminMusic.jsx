import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Music,
  Plus,
  Edit,
  Trash2,
  Search,
  Headphones,
  Play,
  Film,
  ListMusic,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  CheckSquare,
  Square,
  Loader2,
  ExternalLink,
  Disc,
  FolderPlus,
  Layers,
  X,
  PlusCircle,
  MinusCircle,
  Eye,
  Calendar,
  Volume2,
  Check,
  Users
} from 'lucide-react';
import API from '../../services/api';
import AdminConfirmModal, { AdminToast } from '../../components/admin/AdminConfirmModal';
import SectorPageControl from './SectorPageControl';
import GlassModal from '../../components/common/GlassModal';
import GlassButton from '../../components/common/GlassButton';
import SafeImage from '../../components/common/SafeImage';
import { getYouTubeMusicId, getYouTubePlaylistId, useMusicPlayer } from '../../context/MusicPlayerContext';

const AdminMusic = () => {
  const { playTrack, currentTrack, isPlaying, togglePlay } = useMusicPlayer();
  const [searchParams, setSearchParams] = useSearchParams();

  // Active view tab: 'tracks' | 'albums' | 'artists' | 'page-control'
  const [activeTab, setActiveTab] = useState(() => {
    const t = searchParams.get('tab');
    if (t === 'albums' || t === 'artists' || t === 'page-control') return t;
    return 'tracks';
  });

  // --- SONGS STATE ---
  const [songs, setSongs] = useState([]);
  const [toast, setToast] = useState(null);
  const [confirmAction, setConfirmAction] = useState(null);

  const showToast = (text, type = 'success') => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 3200);
  };
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [genreFilter, setGenreFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  // --- ALBUMS STATE ---
  const [albums, setAlbums] = useState([]);
  const [albumSearch, setAlbumSearch] = useState('');
  const [albumGenreFilter, setAlbumGenreFilter] = useState('All');
  const [albumLoading, setAlbumLoading] = useState(false);
  const [isAlbumModalOpen, setIsAlbumModalOpen] = useState(false);
  const [editingAlbum, setEditingAlbum] = useState(null);
  const [albumActionLoading, setAlbumActionLoading] = useState(false);
  const [albumFormData, setAlbumFormData] = useState({
    title: '',
    artist: '',
    coverUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80',
    releaseYear: 2025,
    genre: 'Tamil',
    description: '',
    songs: []
  });

  // --- MANAGE ALBUM TRACKS MODAL STATE ---
  const [isManageTracksOpen, setIsManageTracksOpen] = useState(false);
  const [selectedAlbumForTracks, setSelectedAlbumForTracks] = useState(null);
  const [trackSearchInModal, setTrackSearchInModal] = useState('');
  const [trackActionLoading, setTrackActionLoading] = useState(false);

  // --- FEATURED ARTISTS STATE ---
  const [artists, setArtists] = useState([]);
  const [artistsLoading, setArtistsLoading] = useState(false);
  const [artistSearch, setArtistSearch] = useState('');
  const [isArtistModalOpen, setIsArtistModalOpen] = useState(false);
  const [editingArtist, setEditingArtist] = useState(null);
  const [artistActionLoading, setArtistActionLoading] = useState(false);
  const [artistFormData, setArtistFormData] = useState({
    name: '',
    avatarUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=400&q=80',
    genres: 'Pop, Electronic',
    monthlyListeners: 1200000,
    bio: ''
  });

  // --- SONG MODAL STATE ---
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('single'); // 'single' | 'playlist'
  const [editingSong, setEditingSong] = useState(null);
  const [albumSelectionMode, setAlbumSelectionMode] = useState('existing'); // 'existing' | 'custom'
  const [formData, setFormData] = useState({
    title: '',
    artist: '',
    album: 'Single',
    albumId: null,
    genre: 'Pop',
    duration: '3:30',
    releaseYear: 2025,
    coverUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80',
    audioUrl: 'https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=electronic-future-beats-117997.mp3',
    lyrics: '',
    isPublished: true,
    featured: false
  });
  const [actionLoading, setActionLoading] = useState(false);

  // --- PLAYLIST IMPORTER STATE ---
  const [playlistUrl, setPlaylistUrl] = useState('');
  const [playlistTitle, setPlaylistTitle] = useState('');
  const [playlistGenre, setPlaylistGenre] = useState('Pop');
  const [playlistTracks, setPlaylistTracks] = useState([]);
  const [selectedIndices, setSelectedIndices] = useState(new Set());
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState('');
  const [importLoading, setImportLoading] = useState(false);
  const [importSuccess, setImportSuccess] = useState('');

  // Handle query params on initial load
  useEffect(() => {
    if (searchParams.get('create') === 'true') {
      handleOpenAdd();
      searchParams.delete('create');
      setSearchParams(searchParams, { replace: true });
    }
    if (searchParams.get('createAlbum') === 'true') {
      handleOpenAddAlbum();
      searchParams.delete('createAlbum');
      setSearchParams(searchParams, { replace: true });
    }
    if (searchParams.get('tab') === 'albums') {
      setActiveTab('albums');
    }
  }, [searchParams]);

  // Initial fetch for songs, albums, and artists
  useEffect(() => {
    fetchSongs();
    fetchAlbums();
    fetchArtists();
  }, [genreFilter]);

  const fetchArtists = async () => {
    try {
      setArtistsLoading(true);
      const res = await API.get('/music/artists');
      if (res.data.success) {
        setArtists(res.data.data || []);
      }
    } catch (err) {
      console.error('[Admin Music Artists Error]', err);
    } finally {
      setArtistsLoading(false);
    }
  };

  const handleOpenAddArtist = () => {
    setEditingArtist(null);
    setArtistFormData({
      name: '',
      avatarUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=400&q=80',
      genres: 'Pop, Electronic',
      monthlyListeners: 1200000,
      bio: ''
    });
    setIsArtistModalOpen(true);
  };

  const handleOpenEditArtist = (artist) => {
    setEditingArtist(artist);
    setArtistFormData({
      name: artist.name || '',
      avatarUrl: artist.avatarUrl || '',
      genres: Array.isArray(artist.genres) ? artist.genres.join(', ') : (artist.genres || ''),
      monthlyListeners: artist.monthlyListeners ?? 1200000,
      bio: artist.bio || ''
    });
    setIsArtistModalOpen(true);
  };

  const handleSaveArtist = async (e) => {
    e.preventDefault();
    setArtistActionLoading(true);
    try {
      const payload = {
        name: artistFormData.name.trim(),
        avatarUrl: artistFormData.avatarUrl.trim(),
        genres: artistFormData.genres.split(',').map(g => g.trim()).filter(Boolean),
        monthlyListeners: Number(artistFormData.monthlyListeners) || 0,
        bio: artistFormData.bio.trim()
      };
      if (editingArtist) {
        await API.put(`/music/artists/${editingArtist._id}`, payload);
        showToast(`Updated artist "${payload.name}"`);
      } else {
        await API.post('/music/artists', payload);
        showToast(`Added featured artist "${payload.name}"`);
      }
      setIsArtistModalOpen(false);
      fetchArtists();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save artist', 'error');
    } finally {
      setArtistActionLoading(false);
    }
  };

  const handleDeleteArtist = (artist) => {
    setConfirmAction({
      title: 'Delete Featured Artist',
      message: `Remove "${artist.name}" from Featured Artists?`,
      confirmText: 'Delete',
      danger: true,
      onConfirm: async () => {
        try {
          await API.delete(`/music/artists/${artist._id}`);
          showToast(`Removed "${artist.name}"`);
          fetchArtists();
        } catch (err) {
          showToast(err.response?.data?.message || 'Failed to delete artist', 'error');
        }
      }
    });
  };

  const fetchSongs = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (genreFilter !== 'All') params.append('genre', genreFilter);
      if (search) params.append('search', search);
      params.append('limit', '100');

      const res = await API.get(`/music/songs?${params.toString()}`);
      if (res.data.success) {
        setSongs(res.data.data);
        setTotal(res.data.total);
      }
    } catch (err) {
      console.error('[Admin Music Songs Error]', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAlbums = async (overrideGenre) => {
    try {
      setAlbumLoading(true);
      const params = new URLSearchParams();
      const activeGenre = overrideGenre !== undefined ? overrideGenre : albumGenreFilter;
      if (activeGenre !== 'All') params.append('genre', activeGenre);
      if (albumSearch) params.append('search', albumSearch);

      const res = await API.get(`/music/albums?${params.toString()}`);
      if (res.data.success) {
        setAlbums(res.data.data);
      }
    } catch (err) {
      console.error('[Admin Music Albums Error]', err);
    } finally {
      setAlbumLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchSongs();
  };

  const handleAlbumSearchSubmit = (e) => {
    e.preventDefault();
    fetchAlbums();
  };

  // --- SONG CRUD HANDLERS ---
  const handleOpenAdd = () => {
    setEditingSong(null);
    setModalMode('single');
    setAlbumSelectionMode('existing');
    setPlaylistUrl('');
    setPlaylistTitle('');
    setPlaylistTracks([]);
    setPreviewError('');
    setImportSuccess('');
    setFormData({
      title: '',
      artist: '',
      album: 'Single',
      albumId: null,
      genre: 'Pop',
      duration: '3:30',
      releaseYear: 2025,
      coverUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80',
      audioUrl: 'https://cdn.pixabay.com/download/audio/2022/05/27/audio_1808fbf07a.mp3?filename=electronic-future-beats-117997.mp3',
      lyrics: '',
      isPublished: true,
      featured: false
    });
    setIsModalOpen(true);
  };

  const handleOpenPlaylistImport = () => {
    setEditingSong(null);
    setModalMode('playlist');
    setPreviewError('');
    setImportSuccess('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (song) => {
    setEditingSong(song);
    setModalMode('single');
    const hasAlbumInList = albums.some((a) => a._id === song.albumId || a.title === song.album);
    setAlbumSelectionMode(hasAlbumInList || song.album === 'Single' ? 'existing' : 'custom');
    setFormData({
      ...song,
      albumId: song.albumId || null
    });
    setIsModalOpen(true);
  };

  const handleTogglePublish = async (song) => {
    try {
      await API.put(`/music/songs/${song._id}`, { isPublished: !song.isPublished });
      showToast(`${song.title} ${song.isPublished ? 'unpublished' : 'published'}`);
      fetchSongs();
    } catch (err) {
      showToast('Could not update status', 'error');
    }
  };

  const handleDelete = (id) => {
    setConfirmAction({
      title: 'Delete Track',
      message: 'Delete this track from the music catalog?',
      onConfirm: async () => {
        try {
          await API.delete(`/music/songs/${id}`);
          showToast('Track deleted');
          fetchSongs();
          fetchAlbums();
        } catch (err) {
          showToast('Delete failed', 'error');
        } finally {
          setConfirmAction(null);
        }
      }
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const payload = {
        ...formData,
        releaseYear: parseInt(formData.releaseYear) || 2025
      };

      if (editingSong) {
        await API.put(`/music/songs/${editingSong._id}`, payload);
      } else {
        await API.post('/music/songs', payload);
      }

      setIsModalOpen(false);
      showToast(editingSong ? 'Track updated' : 'Track created');
      fetchSongs();
      fetchAlbums();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save song', 'error');
    } finally {
      setActionLoading(false);
    }
  };

  // --- ALBUM CRUD HANDLERS ---
  const handleOpenAddAlbum = () => {
    setEditingAlbum(null);
    setAlbumFormData({
      title: '',
      artist: '',
      coverUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=600&q=80',
      releaseYear: 2025,
      genre: 'Tamil',
      description: '',
      songs: []
    });
    setIsAlbumModalOpen(true);
  };

  const handleOpenEditAlbum = (album) => {
    setEditingAlbum(album);
    setAlbumFormData({
      title: album.title || '',
      artist: album.artist || '',
      coverUrl: album.coverUrl || '',
      releaseYear: album.releaseYear || 2025,
      genre: album.genre || 'Tamil',
      description: album.description || '',
      songs: (album.songs || []).map((s) => (typeof s === 'string' ? s : s._id))
    });
    setIsAlbumModalOpen(true);
  };

  const handleSaveAlbum = async (e) => {
    e.preventDefault();
    if (!albumFormData.title.trim() || !albumFormData.artist.trim() || !albumFormData.coverUrl.trim()) {
      showToast('Please fill in album title, artist, and cover art URL.', 'error');
      return;
    }

    setAlbumActionLoading(true);
    try {
      const payload = {
        ...albumFormData,
        releaseYear: parseInt(albumFormData.releaseYear, 10) || 2025
      };

      if (editingAlbum) {
        await API.put(`/music/albums/${editingAlbum._id}`, payload);
      } else {
        await API.post('/music/albums', payload);
      }

      setIsAlbumModalOpen(false);
      showToast(editingAlbum ? 'Album updated' : 'Album created');
      fetchAlbums();
      fetchSongs();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save album', 'error');
    } finally {
      setAlbumActionLoading(false);
    }
  };

  const handleDeleteAlbum = (albumId) => {
    setConfirmAction({
      title: 'Delete Album',
      message: 'Delete this album? Tracks belonging to this album will be detached and marked as Singles.',
      onConfirm: async () => {
        try {
          await API.delete(`/music/albums/${albumId}`);
          showToast('Album deleted');
          fetchAlbums();
          fetchSongs();
        } catch (err) {
          showToast('Failed to delete album', 'error');
        } finally {
          setConfirmAction(null);
        }
      }
    });
  };

  // --- MANAGE ALBUM TRACKS HANDLERS ---
  const handleOpenManageTracks = (album) => {
    setSelectedAlbumForTracks(album);
    setTrackSearchInModal('');
    setIsManageTracksOpen(true);
  };

  const handleAddSongToActiveAlbum = async (songId) => {
    if (!selectedAlbumForTracks) return;
    setTrackActionLoading(true);
    try {
      const res = await API.post(`/music/albums/${selectedAlbumForTracks._id}/songs`, {
        songIds: [songId]
      });
      if (res.data.success) {
        setSelectedAlbumForTracks(res.data.data);
        fetchAlbums();
        fetchSongs();
      }
    } catch (err) {
      showToast('Failed to add track to album', 'error');
    } finally {
      setTrackActionLoading(false);
    }
  };

  const handleRemoveSongFromActiveAlbum = async (songId) => {
    if (!selectedAlbumForTracks) return;
    setTrackActionLoading(true);
    try {
      const res = await API.delete(`/music/albums/${selectedAlbumForTracks._id}/songs/${songId}`);
      if (res.data.success) {
        setSelectedAlbumForTracks(res.data.data);
        fetchAlbums();
        fetchSongs();
      }
    } catch (err) {
      showToast('Failed to remove track from album', 'error');
    } finally {
      setTrackActionLoading(false);
    }
  };

  // --- PLAYLIST IMPORT HANDLERS ---
  const handlePreviewPlaylist = async (urlToFetch = null) => {
    const targetUrl = urlToFetch || playlistUrl;
    if (!targetUrl.trim()) {
      setPreviewError('Please enter a YouTube Playlist URL (e.g. https://www.youtube.com/playlist?list=...)');
      return;
    }
    setPreviewLoading(true);
    setPreviewError('');
    setImportSuccess('');

    try {
      const res = await API.post('/music/playlist-preview', {
        playlistUrl: targetUrl.trim(),
        defaultGenre: playlistGenre
      });

      if (res.data.success) {
        setPlaylistTitle(res.data.title || 'Imported Playlist');
        setPlaylistTracks(res.data.tracks || []);
        const newIndices = new Set();
        (res.data.tracks || []).forEach((t, i) => {
          if (!t.alreadyExists) newIndices.add(i);
        });
        setSelectedIndices(newIndices);
      }
    } catch (err) {
      setPreviewError(err.response?.data?.message || err.message || 'Failed to preview playlist tracks');
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleImportPlaylist = async () => {
    if (selectedIndices.size === 0) {
      setPreviewError('Please select at least one track to import');
      return;
    }

    setImportLoading(true);
    setPreviewError('');
    setImportSuccess('');

    const tracksToImport = Array.from(selectedIndices).map((idx) => ({
      ...playlistTracks[idx],
      album: playlistTitle || playlistTracks[idx].album,
      genre: playlistGenre
    }));

    try {
      const res = await API.post('/music/playlist-import', {
        playlistUrl,
        playlistTitle,
        defaultGenre: playlistGenre,
        tracks: tracksToImport
      });

      if (res.data.success) {
        setImportSuccess(res.data.message || `Imported ${res.data.importedCount} tracks successfully!`);
        fetchSongs();
        fetchAlbums();
        setTimeout(() => {
          setIsModalOpen(false);
          setImportSuccess('');
          setPlaylistTracks([]);
          setSelectedIndices(new Set());
        }, 1500);
      }
    } catch (err) {
      setPreviewError(err.response?.data?.message || err.message || 'Import failed');
    } finally {
      setImportLoading(false);
    }
  };

  const toggleSelectAll = () => {
    if (selectedIndices.size === playlistTracks.length) {
      setSelectedIndices(new Set());
    } else {
      setSelectedIndices(new Set(playlistTracks.map((_, i) => i)));
    }
  };

  const toggleSelectIndex = (idx) => {
    const updated = new Set(selectedIndices);
    if (updated.has(idx)) {
      updated.delete(idx);
    } else {
      updated.add(idx);
    }
    setSelectedIndices(updated);
  };

  return (
    <div className="space-y-6">
      <AdminToast toast={toast} />
      <AdminConfirmModal
        isOpen={!!confirmAction}
        title={confirmAction?.title}
        message={confirmAction?.message}
        confirmText="Delete"
        onConfirm={() => confirmAction?.onConfirm?.()}
        onCancel={() => setConfirmAction(null)}
      />
      {/* HEADER WITH TITLE & ACTION BUTTONS */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pb-5 border-b border-white/10">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-[#A855F7]/15 text-[#A855F7] border border-[#A855F7]/30">
              <Music className="w-5 h-5" />
            </div>
            <span>
              Music Management {activeTab === 'tracks' ? `(${total} Tracks)` : `(${albums.length} Albums)`}
            </span>
          </h2>
          <p className="text-xs text-white/50 mt-1">
            Audio catalog tracks, studio albums, film soundtracks, and streaming licenses
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {activeTab === 'tracks' ? (
            <>
              <button
                onClick={handleOpenPlaylistImport}
                className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#A855F7]/15 border border-[#A855F7]/40 text-[#A855F7] text-xs font-bold hover:bg-[#A855F7]/25 transition-all active:scale-95 shadow-[0_0_15px_rgba(168,85,247,0.15)]"
              >
                <ListMusic className="w-4 h-4" />
                <span>Import Playlist</span>
              </button>

              <button
                onClick={handleOpenAdd}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#A855F7] text-white text-xs font-bold shadow-[0_0_20px_rgba(168,85,247,0.3)] hover:bg-[#9333ea] transition-all active:scale-95"
              >
                <Plus className="w-4 h-4" />
                <span>Add Track</span>
              </button>
            </>
          ) : activeTab === 'albums' ? (
            <button
              onClick={handleOpenAddAlbum}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#A855F7] text-white text-xs font-bold shadow-[0_0_20px_rgba(168,85,247,0.3)] hover:bg-[#9333ea] transition-all active:scale-95"
            >
              <FolderPlus className="w-4 h-4" />
              <span>Create Album</span>
            </button>
          ) : activeTab === 'artists' ? (
            <button
              onClick={handleOpenAddArtist}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#A855F7] text-white text-xs font-bold shadow-[0_0_20px_rgba(168,85,247,0.3)] hover:bg-[#9333ea] transition-all active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span>Add Featured Artist</span>
            </button>
          ) : null}
        </div>
      </div>

      {/* VIEW NAVIGATION TABS (Tracks vs Albums) */}
      <div className="flex items-center gap-2 border-b border-white/10 pb-3">
        <button
          onClick={() => {
            setActiveTab('tracks');
            setSearchParams({ tab: 'tracks' });
          }}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'tracks'
              ? 'bg-[#A855F7] text-white shadow-[0_0_15px_rgba(168,85,247,0.3)]'
              : 'liquid-glass text-white/60 hover:text-white'
          }`}
        >
          <Music className="w-4 h-4" />
          <span>All Tracks ({total})</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('albums');
            setSearchParams({ tab: 'albums' });
            fetchAlbums();
          }}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'albums'
              ? 'bg-[#A855F7] text-white shadow-[0_0_15px_rgba(168,85,247,0.3)]'
              : 'liquid-glass text-white/60 hover:text-white'
          }`}
        >
          <Disc className="w-4 h-4" />
          <span>Albums & Soundtracks ({albums.length})</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('artists');
            setSearchParams({ tab: 'artists' });
            fetchArtists();
          }}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            activeTab === 'artists'
              ? 'bg-[#A855F7] text-white shadow-[0_0_15px_rgba(168,85,247,0.3)]'
              : 'liquid-glass text-white/60 hover:text-white'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Featured Artists ({artists.length})</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab('page-control');
            setSearchParams({ tab: 'page-control' });
          }}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
            activeTab === 'page-control'
              ? 'bg-[#A855F7] text-white shadow-[0_0_15px_rgba(168,85,247,0.3)]'
              : 'liquid-glass text-white/60 hover:text-white'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Music Page Control</span>
        </button>
      </div>

      {activeTab === 'artists' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="relative sm:w-80">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
              <input
                type="text"
                placeholder="Search featured artists..."
                value={artistSearch}
                onChange={(e) => setArtistSearch(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-white placeholder-white/40 focus:outline-none focus:border-[#A855F7]"
              />
            </div>
            <span className="text-xs text-white/50 font-mono">
              Sorted by Monthly Listeners • Shown on /music page
            </span>
          </div>

          {artistsLoading ? (
            <div className="py-16 text-center text-xs text-white/40 font-mono">Loading featured artists...</div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {artists
                .filter((a) => !artistSearch.trim() || a.name?.toLowerCase().includes(artistSearch.trim().toLowerCase()))
                .map((artist) => (
                  <div
                    key={artist._id}
                    className="liquid-glass rounded-2xl p-4 border border-white/10 hover:border-[#A855F7]/40 transition-all flex flex-col justify-between gap-3"
                  >
                    <div className="flex flex-col items-center text-center">
                      <img
                        src={artist.avatarUrl}
                        alt={artist.name}
                        className="w-20 h-20 rounded-full object-cover border border-white/20 shadow-lg mb-3"
                      />
                      <h4 className="text-sm font-bold text-white truncate max-w-full">{artist.name}</h4>
                      <p className="text-[11px] text-white/50 truncate max-w-full mt-0.5">
                        {artist.genres?.join(', ') || 'Music Artist'}
                      </p>
                      <span className="mt-2 px-2 py-0.5 rounded-full bg-[#A855F7]/15 text-[#C084FC] border border-[#A855F7]/30 text-[10px] font-mono font-bold">
                        {Number(artist.monthlyListeners || 0).toLocaleString()} listeners
                      </span>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/10">
                      <button
                        type="button"
                        onClick={() => handleOpenEditArtist(artist)}
                        className="flex-1 inline-flex items-center justify-center gap-1.5 py-1.5 rounded-xl bg-white/5 hover:bg-[#A855F7]/20 text-white/80 hover:text-[#C084FC] text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteArtist(artist)}
                        className="p-1.5 rounded-xl bg-red-500/15 hover:bg-red-500/25 text-red-400 transition-colors cursor-pointer"
                        title="Delete Artist"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'page-control' && (
        <SectorPageControl sector="music" embedded />
      )}

      {/* TAB 1: ALL TRACKS VIEW */}
      {activeTab === 'tracks' && (
        <div className="space-y-4">
          {/* Search & Filter Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <form onSubmit={handleSearchSubmit} className="relative sm:w-80">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/60" />
              <input
                type="text"
                placeholder="Search track title, artist, or album..."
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
              <option value="Rock">Rock</option>
              <option value="Hip-Hop">Hip-Hop</option>
            </select>
          </div>

          {/* Tracks Table */}
          <div className="rounded-2xl border border-white/10 overflow-hidden bg-[#0A0D14]/90 backdrop-blur-xl shadow-2xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-white/[0.03] border-b border-white/10 text-white/50 uppercase tracking-wider font-mono text-[11px]">
                  <tr>
                    <th className="py-3 px-4">Track & Artist</th>
                    <th className="py-3 px-4">Album Assignment</th>
                    <th className="py-3 px-4">Genre / Duration</th>
                    <th className="py-3 px-4">Stream Plays</th>
                    <th className="py-3 px-4">Publish State</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {songs.map((s) => {
                    const isCurrentPlaying = currentTrack?._id === s._id && isPlaying;
                    return (
                      <tr key={s._id} className="hover:bg-white/5 transition-colors">
                        <td className="py-3 px-4 flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => (isCurrentPlaying ? togglePlay() : playTrack(s, songs))}
                            className="relative w-10 h-10 rounded-xl overflow-hidden group flex-shrink-0 border border-white/10"
                            title={isCurrentPlaying ? 'Pause' : 'Play'}
                          >
                            <img
                              src={s.coverUrl}
                              alt={s.title}
                              className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                            />
                            <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                              <Play className="w-4 h-4 text-white fill-white" />
                            </div>
                            {isCurrentPlaying && (
                              <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                                <Volume2 className="w-4 h-4 text-[#39FF88] animate-pulse" />
                              </div>
                            )}
                          </button>
                          <div className="min-w-0">
                            <span className="font-bold text-white block truncate">{s.title}</span>
                            <span className="text-[11px] text-white/50 block truncate">{s.artist}</span>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                              s.album && s.album !== 'Single'
                                ? 'bg-purple-500/15 text-purple-300 border-purple-500/30'
                                : 'bg-white/5 text-white/50 border-white/10'
                            }`}
                          >
                            <Disc className="w-3 h-3 opacity-60" />
                            <span className="truncate max-w-[150px]">{s.album || 'Single'}</span>
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span className="text-white/80 font-medium">{s.genre}</span>
                          <span className="text-white/60 block text-[11px]">{s.duration}</span>
                        </td>
                        <td className="py-3 px-4 text-white/60 font-mono">
                          {s.plays?.toLocaleString() || 0}
                        </td>
                        <td className="py-3 px-4">
                          <button
                            onClick={() => handleTogglePublish(s)}
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase transition-all ${
                              s.isPublished
                                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 hover:bg-emerald-500/30'
                                : 'bg-white/10 text-white/50 hover:bg-white/15'
                            }`}
                          >
                            {s.isPublished ? 'Live' : 'Draft'}
                          </button>
                        </td>
                        <td className="py-3 px-4 text-right space-x-2">
                          <button
                            onClick={() => handleOpenEdit(s)}
                            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-white/70 hover:text-white transition-colors"
                            title="Edit Track"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(s._id)}
                            className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {songs.length === 0 && !loading && (
                    <tr>
                      <td colSpan="6" className="py-12 text-center text-white/60">
                        No tracks found in catalog. Click "+ Add Track" or "Import Playlist" above.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ALBUMS & SOUNDTRACKS VIEW */}
      {activeTab === 'albums' && (
        <div className="space-y-4">
          {/* Albums Search & Filter Bar */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <form onSubmit={handleAlbumSearchSubmit} className="relative sm:w-80">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/60" />
              <input
                type="text"
                placeholder="Search album title, artist, or soundtrack..."
                value={albumSearch}
                onChange={(e) => setAlbumSearch(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-white/40 focus:outline-none focus:border-[#A855F7] focus:bg-white/[0.07] transition-all"
              />
            </form>

            <div className="flex items-center gap-3">
              <select
                value={albumGenreFilter}
                onChange={(e) => {
                  const nextGenre = e.target.value;
                  setAlbumGenreFilter(nextGenre);
                  fetchAlbums(nextGenre);
                }}
                className="px-3.5 py-2 rounded-xl bg-[#0B0E17] border border-white/10 text-xs text-white focus:outline-none focus:border-[#A855F7]"
              >
                <option value="All">All Genres</option>
                <option value="Tamil">Tamil</option>
                <option value="Soundtrack">Soundtrack</option>
                <option value="Pop">Pop</option>
                <option value="Rock">Rock</option>
                <option value="Electronic">Electronic</option>
                <option value="Hip-Hop">Hip-Hop</option>
                <option value="Lo-fi">Lo-fi</option>
              </select>

              <button
                onClick={handleOpenAddAlbum}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#A855F7] text-white text-xs font-bold hover:bg-[#9333ea] transition-all shadow-md active:scale-95"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Album</span>
              </button>
            </div>
          </div>

          {/* Albums Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {albums.map((album) => {
              const trackCount = album.songs?.length || 0;
              return (
                <div
                  key={album._id}
                  className="liquid-glass-elevated rounded-2xl border border-white/10 overflow-hidden flex flex-col justify-between hover:border-[#A855F7]/40 transition-all group"
                >
                  <div className="relative aspect-square w-full overflow-hidden bg-black/60">
                    <img
                      src={album.coverUrl}
                      alt={album.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-black/75 backdrop-blur-md text-[10px] font-mono font-bold text-[#A855F7] border border-white/15">
                      {album.releaseYear || 2025}
                    </div>
                    <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-black/75 backdrop-blur-md text-[10px] font-bold text-white/80 border border-white/15">
                      {album.genre || 'Music'}
                    </div>

                    {/* Quick Play Album Button Overlay */}
                    {trackCount > 0 && (
                      <button
                        onClick={() => playTrack(album.songs[0], album.songs)}
                        className="absolute bottom-3 right-3 w-10 h-10 rounded-full bg-[#A855F7] text-white flex items-center justify-center shadow-2xl opacity-0 group-hover:opacity-100 transition-opacity hover:scale-110 active:scale-95 cursor-pointer"
                        title="Play Album"
                      >
                        <Play className="w-4 h-4 fill-white ml-0.5" />
                      </button>
                    )}
                  </div>

                  <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-bold text-sm text-white truncate" title={album.title}>
                        {album.title}
                      </h3>
                      <p className="text-xs text-white/60 truncate mt-0.5" title={album.artist}>
                        {album.artist}
                      </p>
                      {album.description && (
                        <p className="text-[11px] text-white/60 line-clamp-2 mt-1">
                          {album.description}
                        </p>
                      )}
                    </div>

                    <div className="pt-3 border-t border-white/10 space-y-2.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-purple-300 font-mono font-bold flex items-center gap-1.5">
                          <Disc className="w-3.5 h-3.5 text-[#A855F7]" />
                          <span>{trackCount} {trackCount === 1 ? 'Track' : 'Tracks'}</span>
                        </span>

                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => handleOpenEditAlbum(album)}
                            className="p-1.5 rounded-lg bg-white/5 hover:bg-white/15 text-white/70 hover:text-white transition-colors"
                            title="Edit Album Metadata"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteAlbum(album._id)}
                            className="p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors"
                            title="Delete Album"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Manage Tracks in Album Button */}
                      <button
                        onClick={() => handleOpenManageTracks(album)}
                        className="w-full py-1.5 px-3 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-xs font-bold text-white flex items-center justify-center gap-1.5 transition-all active:scale-95"
                      >
                        <ListMusic className="w-3.5 h-3.5 text-[#A855F7]" />
                        <span>Manage Album Tracks ({trackCount})</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {albums.length === 0 && !albumLoading && (
            <div className="text-center py-16 liquid-glass rounded-3xl border border-white/10">
              <Disc className="w-12 h-12 text-[#A855F7]/40 mx-auto mb-3" />
              <p className="text-base font-bold text-white">No Albums Found</p>
              <p className="text-xs text-white/50 mt-1 max-w-sm mx-auto">
                Organize your tracks into studio albums or film soundtracks. Click "Create Album" to start your first album.
              </p>
              <button
                onClick={handleOpenAddAlbum}
                className="mt-4 px-4 py-2 rounded-xl bg-[#A855F7] text-white text-xs font-bold shadow-lg hover:bg-[#9333ea] transition-all inline-flex items-center gap-1.5"
              >
                <FolderPlus className="w-4 h-4" />
                <span>Create First Album</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* MODAL 1: ADD / EDIT SONG MODAL */}
      <GlassModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={
          editingSong
            ? `Edit Track: ${editingSong.title}`
            : modalMode === 'playlist'
            ? 'Import Music from Playlist Link'
            : 'Add New Track'
        }
      >
        {/* Segmented Mode Switcher */}
        {!editingSong && (
          <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-white/[0.04] border border-white/10 mb-4">
            <button
              type="button"
              onClick={() => setModalMode('single')}
              className={`flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                modalMode === 'single'
                  ? 'bg-[#A855F7] text-white shadow-[0_0_15px_rgba(168,85,247,0.4)]'
                  : 'text-white/60 hover:text-white hover:bg-white/5'
              }`}
            >
              <Music className="w-3.5 h-3.5" />
              <span>Single Track</span>
            </button>
            <button
              type="button"
              onClick={() => setModalMode('playlist')}
              className={`flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                modalMode === 'playlist'
                  ? 'bg-[#A855F7] text-white shadow-[0_0_15px_rgba(168,85,247,0.4)]'
                  : 'text-white/60 hover:text-white hover:bg-white/5'
              }`}
            >
              <ListMusic className="w-3.5 h-3.5" />
              <span>Import from Playlist Link</span>
            </button>
          </div>
        )}

        {/* 1. SINGLE TRACK FORM */}
        {modalMode === 'single' && (
          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1">Track Title</label>
              <input
                type="text"
                required
                placeholder="e.g. Oorum Blood or Singari"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#A855F7] focus:bg-white/[0.07] transition-all"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-white/70 mb-1">Artist / Composer</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Pradeep Ranganathan, Anirudh"
                  value={formData.artist}
                  onChange={(e) => setFormData({ ...formData, artist: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#A855F7] focus:bg-white/[0.07] transition-all"
                />
              </div>

              {/* ALBUM SELECTOR (Select Existing Album or Type Custom) */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-semibold text-white/70">Assign to Album</label>
                  <button
                    type="button"
                    onClick={() => setAlbumSelectionMode(albumSelectionMode === 'existing' ? 'custom' : 'existing')}
                    className="text-[10px] text-[#A855F7] hover:underline font-bold"
                  >
                    {albumSelectionMode === 'existing' ? '+ Custom Name' : 'Select Existing'}
                  </button>
                </div>

                {albumSelectionMode === 'existing' ? (
                  <select
                    value={formData.albumId || (formData.album === 'Single' ? 'single' : (albums.find(a => a.title.toLowerCase() === formData.album?.toLowerCase())?._id || 'single'))}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === 'single') {
                        setFormData({ ...formData, album: 'Single', albumId: null });
                      } else {
                        const matched = albums.find(a => a._id === val);
                        if (matched) {
                          setFormData({
                            ...formData,
                            album: matched.title,
                            albumId: matched._id,
                            coverUrl: formData.coverUrl.includes('unsplash') ? matched.coverUrl : formData.coverUrl,
                            releaseYear: matched.releaseYear || formData.releaseYear
                          });
                        }
                      }
                    }}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0E17] border border-white/10 text-xs text-white focus:outline-none focus:border-[#A855F7] transition-all cursor-pointer"
                  >
                    <option value="single">Single (Standalone Track)</option>
                    {albums.map((alb) => (
                      <option key={alb._id} value={alb._id}>
                        {alb.title} — {alb.artist} ({alb.songs?.length || 0} tracks)
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    placeholder="Enter custom album or soundtrack title..."
                    value={formData.album}
                    onChange={(e) => setFormData({ ...formData, album: e.target.value, albumId: null })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#A855F7] focus:bg-white/[0.07] transition-all"
                  />
                )}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-white/70 mb-1">Genre</label>
                <input
                  type="text"
                  placeholder="e.g. Tamil, Pop"
                  value={formData.genre}
                  onChange={(e) => setFormData({ ...formData, genre: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#A855F7] focus:bg-white/[0.07] transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-white/70 mb-1">Duration (mm:ss)</label>
                <input
                  type="text"
                  placeholder="3:45"
                  value={formData.duration}
                  onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#A855F7] focus:bg-white/[0.07] transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-white/70 mb-1">Release Year</label>
                <input
                  type="number"
                  value={formData.releaseYear}
                  onChange={(e) => setFormData({ ...formData, releaseYear: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#A855F7] focus:bg-white/[0.07] transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1">Cover Artwork URL</label>
              <input
                type="url"
                required
                placeholder="https://..."
                value={formData.coverUrl}
                onChange={(e) => setFormData({ ...formData, coverUrl: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#A855F7] focus:bg-white/[0.07] transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1 flex items-center justify-between">
                <span>Streamable Audio URL, YouTube Music, or Direct MP3</span>
                <span className="text-[10px] text-[#39FF88] font-mono">Supports MP3 & YouTube Music</span>
              </label>
              <input
                type="url"
                required
                placeholder="https://music.youtube.com/watch?v=... or direct .mp3"
                value={formData.audioUrl}
                onChange={(e) => setFormData({ ...formData, audioUrl: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#A855F7] focus:bg-white/[0.07] transition-all focus:border-[#39FF88]"
              />

              {getYouTubePlaylistId(formData.audioUrl) && !editingSong && (
                <div className="mt-2.5 p-3 rounded-xl bg-[#A855F7]/15 border border-[#A855F7]/40 flex items-center justify-between text-xs text-purple-200">
                  <span className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#A855F7] flex-shrink-0" />
                    <span>YouTube Playlist link detected! Import all tracks from this playlist?</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const url = formData.audioUrl;
                      setPlaylistUrl(url);
                      setModalMode('playlist');
                      handlePreviewPlaylist(url);
                    }}
                    className="px-3 py-1 rounded-lg bg-[#A855F7] text-white font-bold text-xs hover:bg-[#9333ea] transition-all flex items-center gap-1.5 flex-shrink-0"
                  >
                    <ListMusic className="w-3.5 h-3.5" />
                    <span>Import All</span>
                  </button>
                </div>
              )}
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
        )}

        {/* 2. PLAYLIST LINK IMPORTER */}
        {modalMode === 'playlist' && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1 flex items-center justify-between">
                <span>Playlist Link (YouTube or YouTube Music)</span>
                <span className="text-[10px] text-[#A855F7] font-mono">Auto-extracts titles, artists & audio</span>
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  placeholder="https://music.youtube.com/playlist?list=... or https://www.youtube.com/playlist?list=..."
                  value={playlistUrl}
                  onChange={(e) => setPlaylistUrl(e.target.value)}
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#A855F7] focus:bg-white/[0.07] transition-all"
                />
                <button
                  type="button"
                  onClick={() => handlePreviewPlaylist()}
                  disabled={previewLoading || !playlistUrl.trim()}
                  className="px-4 py-2.5 rounded-xl bg-[#A855F7] hover:bg-[#9333ea] text-white text-xs font-bold transition-all disabled:opacity-40 flex items-center gap-2 flex-shrink-0"
                >
                  {previewLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                  <span>{previewLoading ? 'Scanning...' : 'Fetch Tracks'}</span>
                </button>
              </div>
            </div>

            {previewError && (
              <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                <span>{previewError}</span>
              </div>
            )}

            {importSuccess && (
              <div className="p-3 rounded-xl bg-[#39FF88]/15 border border-[#39FF88]/30 text-[#39FF88] text-xs flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                <span>{importSuccess}</span>
              </div>
            )}

            {playlistTracks.length > 0 && (
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-white font-bold">{playlistTitle} ({playlistTracks.length} tracks found)</span>
                  <button
                    type="button"
                    onClick={toggleSelectAll}
                    className="text-[#A855F7] hover:underline font-bold text-[11px] flex items-center gap-1"
                  >
                    {selectedIndices.size === playlistTracks.length ? (
                      <>
                        <Square className="w-3 h-3" />
                        <span>Deselect All</span>
                      </>
                    ) : (
                      <>
                        <CheckSquare className="w-3 h-3" />
                        <span>Select All</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1 divide-y divide-white/5 rounded-xl border border-white/10 bg-black/40 p-2">
                  {playlistTracks.map((track, idx) => {
                    const isSelected = selectedIndices.has(idx);
                    return (
                      <div
                        key={idx}
                        onClick={() => toggleSelectIndex(idx)}
                        className={`flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-colors ${
                          isSelected ? 'bg-white/[0.07]' : 'hover:bg-white/[0.03] opacity-60'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => {}}
                          className="rounded border-white/20 bg-black text-[#A855F7] cursor-pointer"
                        />
                        <img
                          src={track.coverUrl}
                          alt={track.title}
                          className="w-9 h-9 rounded-md object-cover bg-white/5 flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-bold text-white truncate">{track.title}</p>
                          <p className="text-[11px] text-white/50 truncate">{track.artist}</p>
                        </div>
                        <span className="text-[11px] font-mono text-white/60 flex-shrink-0">
                          {track.duration}
                        </span>
                        {track.alreadyExists ? (
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-white/10 text-white/50 border border-white/10 flex-shrink-0">
                            IN CATALOG
                          </span>
                        ) : (
                          <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-[#39FF88]/20 text-[#39FF88] border border-[#39FF88]/30 flex-shrink-0">
                            NEW
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-3 border-t border-white/10">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-white/10 text-xs font-semibold text-white hover:bg-white/15 transition-all"
              >
                Cancel
              </button>
              <GlassButton
                type="button"
                onClick={handleImportPlaylist}
                loading={importLoading}
                disabled={selectedIndices.size === 0 || importLoading}
                size="sm"
                className="bg-[#A855F7] text-white hover:bg-[#9333ea]"
              >
                {selectedIndices.size > 0
                  ? `Import ${selectedIndices.size} Track${selectedIndices.size > 1 ? 's' : ''}`
                  : 'Select Tracks to Import'}
              </GlassButton>
            </div>
          </div>
        )}
      </GlassModal>

      {/* MODAL 2: CREATE / EDIT ALBUM MODAL */}
      <GlassModal
        isOpen={isAlbumModalOpen}
        onClose={() => setIsAlbumModalOpen(false)}
        title={editingAlbum ? `Edit Album: ${editingAlbum.title}` : 'Create New Music Album'}
      >
        <form onSubmit={handleSaveAlbum} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1">Album / Soundtrack Title</label>
            <input
              type="text"
              required
              placeholder="e.g. Dude (Original Motion Picture Soundtrack) or After Hours"
              value={albumFormData.title}
              onChange={(e) => setAlbumFormData({ ...albumFormData, title: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#A855F7] focus:bg-white/[0.07] transition-all"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1">Primary Artist / Composer</label>
              <input
                type="text"
                required
                placeholder="e.g. Keerthiswaran, Pradeep Ranganathan"
                value={albumFormData.artist}
                onChange={(e) => setAlbumFormData({ ...albumFormData, artist: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#A855F7] focus:bg-white/[0.07] transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1">Genre</label>
              <select
                value={albumFormData.genre}
                onChange={(e) => setAlbumFormData({ ...albumFormData, genre: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#0B0E17] border border-white/10 text-xs text-white focus:outline-none focus:border-[#A855F7]"
              >
                <option value="Tamil">Tamil</option>
                <option value="Soundtrack">Soundtrack</option>
                <option value="Pop">Pop</option>
                <option value="Rock">Rock</option>
                <option value="Electronic">Electronic</option>
                <option value="Hip-Hop">Hip-Hop</option>
                <option value="Classical">Classical</option>
                <option value="English">English</option>
                <option value="Hindi">Hindi</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1">Release Year</label>
              <input
                type="number"
                value={albumFormData.releaseYear}
                onChange={(e) => setAlbumFormData({ ...albumFormData, releaseYear: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#A855F7] focus:bg-white/[0.07] transition-all"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-white/70 mb-1">Cover Artwork URL</label>
              <input
                type="url"
                required
                placeholder="https://..."
                value={albumFormData.coverUrl}
                onChange={(e) => setAlbumFormData({ ...albumFormData, coverUrl: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#A855F7] focus:bg-white/[0.07] transition-all"
              />
            </div>
          </div>

          {/* Cover Art Preview */}
          {albumFormData.coverUrl && (
            <div className="flex items-center gap-3 p-2.5 rounded-xl bg-white/[0.03] border border-white/10">
              <img
                src={albumFormData.coverUrl}
                alt="Preview"
                className="w-12 h-12 rounded-lg object-cover bg-black"
                onError={(e) => { e.currentTarget.style.display = 'none'; }}
              />
              <div className="text-xs">
                <span className="font-bold text-white block">Artwork Preview</span>
                <span className="text-[11px] text-white/50">Square 1:1 ratio is recommended for best presentation</span>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1">Album Description / Liner Notes</label>
            <textarea
              rows={2}
              placeholder="e.g. Official soundtrack featuring viral chartbusters and background themes..."
              value={albumFormData.description}
              onChange={(e) => setAlbumFormData({ ...albumFormData, description: e.target.value })}
              className="w-full px-3.5 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-white/30 focus:outline-none focus:border-[#A855F7] focus:bg-white/[0.07] transition-all"
            />
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-white/10">
            <button
              type="button"
              onClick={() => setIsAlbumModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-white/10 text-xs font-semibold text-white hover:bg-white/15 transition-all"
            >
              Cancel
            </button>
            <GlassButton type="submit" loading={albumActionLoading} size="sm">
              {editingAlbum ? 'Update Album' : 'Create Album'}
            </GlassButton>
          </div>
        </form>
      </GlassModal>

      {/* MODAL 3: MANAGE ALBUM TRACKS (Add / Remove tracks) */}
      <GlassModal
        isOpen={isManageTracksOpen}
        onClose={() => setIsManageTracksOpen(false)}
        title={selectedAlbumForTracks ? `Manage Tracks: ${selectedAlbumForTracks.title}` : 'Manage Album Tracks'}
      >
        {selectedAlbumForTracks && (
          <div className="space-y-5">
            {/* Album Header Banner */}
            <div className="flex items-center gap-3 p-3.5 rounded-2xl bg-white/[0.04] border border-white/10">
              <img
                src={selectedAlbumForTracks.coverUrl}
                alt={selectedAlbumForTracks.title}
                className="w-14 h-14 rounded-xl object-cover border border-white/15 flex-shrink-0"
              />
              <div className="min-w-0 flex-1">
                <h4 className="font-bold text-sm text-white truncate">{selectedAlbumForTracks.title}</h4>
                <p className="text-xs text-white/60 truncate">{selectedAlbumForTracks.artist}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[10px] font-mono font-bold text-purple-300 px-2 py-0.5 rounded-full bg-purple-500/15 border border-purple-500/30">
                    {selectedAlbumForTracks.songs?.length || 0} Tracks Assigned
                  </span>
                  <span className="text-[10px] text-white/60">{selectedAlbumForTracks.genre} • {selectedAlbumForTracks.releaseYear}</span>
                </div>
              </div>
            </div>

            {/* SECTION 1: CURRENT TRACKS IN ALBUM */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-white uppercase tracking-wider font-mono flex items-center gap-1.5">
                  <Disc className="w-3.5 h-3.5 text-[#A855F7]" />
                  <span>Tracks in this Album ({selectedAlbumForTracks.songs?.length || 0})</span>
                </span>
              </div>

              <div className="max-h-48 overflow-y-auto space-y-1.5 divide-y divide-white/5 rounded-xl border border-white/10 bg-black/40 p-2">
                {(selectedAlbumForTracks.songs || []).map((song, idx) => (
                  <div key={song._id || idx} className="flex items-center justify-between gap-3 p-2 rounded-lg hover:bg-white/[0.04] transition-colors">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-5 text-center text-xs font-mono text-white/60">{idx + 1}</span>
                      <img src={song.coverUrl} alt={song.title} className="w-8 h-8 rounded object-cover flex-shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-white truncate">{song.title}</p>
                        <p className="text-[10px] text-white/50 truncate">{song.artist}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="text-[11px] font-mono text-white/60">{song.duration}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveSongFromActiveAlbum(song._id)}
                        disabled={trackActionLoading}
                        className="px-2 py-1 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-red-300 text-[10px] font-bold transition-all flex items-center gap-1"
                        title="Remove from album"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                ))}

                {(!selectedAlbumForTracks.songs || selectedAlbumForTracks.songs.length === 0) && (
                  <div className="py-6 text-center text-white/60 text-xs">
                    No tracks assigned to this album yet. Select tracks below to add them.
                  </div>
                )}
              </div>
            </div>

            {/* SECTION 2: ADD TRACKS FROM CATALOG */}
            <div className="pt-2 border-t border-white/10 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white uppercase tracking-wider font-mono flex items-center gap-1.5">
                  <PlusCircle className="w-3.5 h-3.5 text-[#39FF88]" />
                  <span>Add Tracks from Music Catalog</span>
                </span>
                <span className="text-[10px] text-white/60 font-mono">1-Click Add</span>
              </div>

              {/* Quick Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/60" />
                <input
                  type="text"
                  placeholder="Filter available tracks by title or artist..."
                  value={trackSearchInModal}
                  onChange={(e) => setTrackSearchInModal(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-white/40 focus:outline-none focus:border-[#A855F7]"
                />
              </div>

              {/* Available Songs List */}
              <div className="max-h-48 overflow-y-auto space-y-1 divide-y divide-white/5 rounded-xl border border-white/10 bg-black/40 p-2">
                {songs
                  .filter((s) => {
                    const alreadyInAlbum = (selectedAlbumForTracks.songs || []).some(
                      (albs) => (albs._id || albs) === s._id
                    );
                    if (alreadyInAlbum) return false;
                    if (!trackSearchInModal) return true;
                    const q = trackSearchInModal.toLowerCase();
                    return s.title.toLowerCase().includes(q) || s.artist.toLowerCase().includes(q);
                  })
                  .slice(0, 30)
                  .map((s) => (
                    <div
                      key={s._id}
                      className="flex items-center justify-between gap-3 p-2 rounded-lg hover:bg-white/[0.04] transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img src={s.coverUrl} alt={s.title} className="w-8 h-8 rounded object-cover flex-shrink-0" />
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-white truncate">{s.title}</p>
                          <p className="text-[10px] text-white/50 truncate">
                            {s.artist} {s.album && s.album !== 'Single' ? `• ${s.album}` : ''}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleAddSongToActiveAlbum(s._id)}
                        disabled={trackActionLoading}
                        className="px-2.5 py-1 rounded-lg bg-[#39FF88]/15 hover:bg-[#39FF88]/25 text-[#39FF88] text-[10px] font-bold border border-[#39FF88]/30 transition-all flex items-center gap-1 active:scale-95"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Add to Album</span>
                      </button>
                    </div>
                  ))}
              </div>
            </div>

            <div className="flex justify-end pt-3 border-t border-white/10">
              <button
                type="button"
                onClick={() => setIsManageTracksOpen(false)}
                className="px-4 py-2 rounded-xl bg-white/10 text-xs font-semibold text-white hover:bg-white/15 transition-all"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </GlassModal>

      {/* ADD / EDIT FEATURED ARTIST MODAL */}
      <GlassModal
        isOpen={isArtistModalOpen}
        onClose={() => setIsArtistModalOpen(false)}
        title={editingArtist ? `Edit Artist: ${editingArtist.name}` : 'Add Featured Artist'}
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleSaveArtist} className="space-y-4">
          <div className="flex items-center gap-4">
            <img
              src={artistFormData.avatarUrl || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=400&q=80'}
              alt="Artist preview"
              className="w-16 h-16 rounded-full object-cover border border-white/20 bg-black/40 flex-shrink-0"
            />
            <div className="flex-1">
              <label className="block text-xs font-semibold text-white/80 mb-1">Artist Name</label>
              <input
                type="text"
                required
                placeholder="e.g. Anirudh Ravichander"
                value={artistFormData.name}
                onChange={(e) => setArtistFormData({ ...artistFormData, name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#A855F7]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/80 mb-1">Avatar Image URL</label>
            <input
              type="url"
              required
              placeholder="https://..."
              value={artistFormData.avatarUrl}
              onChange={(e) => setArtistFormData({ ...artistFormData, avatarUrl: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#A855F7] font-mono"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-white/80 mb-1">Genres (comma separated)</label>
              <input
                type="text"
                placeholder="Tamil, Pop, Electronic"
                value={artistFormData.genres}
                onChange={(e) => setArtistFormData({ ...artistFormData, genres: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#A855F7]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-white/80 mb-1">Monthly Listeners (sort order)</label>
              <input
                type="number"
                min="0"
                value={artistFormData.monthlyListeners}
                onChange={(e) => setArtistFormData({ ...artistFormData, monthlyListeners: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#A855F7]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/80 mb-1">Short Bio (optional)</label>
            <textarea
              rows={2}
              placeholder="Artist bio..."
              value={artistFormData.bio}
              onChange={(e) => setArtistFormData({ ...artistFormData, bio: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white focus:outline-none focus:border-[#A855F7]"
            />
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-white/10">
            <button
              type="button"
              onClick={() => setIsArtistModalOpen(false)}
              className="px-4 py-2 rounded-xl bg-white/10 text-xs font-semibold text-white/80 hover:text-white transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={artistActionLoading}
              className="px-5 py-2 rounded-xl bg-[#A855F7] hover:bg-[#9333ea] text-white text-xs font-bold shadow-[0_0_20px_rgba(168,85,247,0.3)] transition-all disabled:opacity-50"
            >
              {artistActionLoading ? 'Saving...' : 'Save Artist'}
            </button>
          </div>
        </form>
      </GlassModal>
    </div>
  );
};

export default AdminMusic;
