import React, { createContext, useContext, useState, useEffect } from 'react';
import API from '../services/api';
import { useAuth } from './AuthContext';

const LibraryContext = createContext();

export const LibraryProvider = ({ children }) => {
  const { user } = useAuth();
  const [library, setLibrary] = useState({ movies: [], anime: [], songs: [], games: [], total: 0 });
  const [playlists, setPlaylists] = useState([]);
  const [continueWatching, setContinueWatching] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      fetchLibrary();
      fetchPlaylists();
      fetchContinueWatching();
    } else {
      setLibrary({ movies: [], anime: [], songs: [], games: [], total: 0 });
      setPlaylists([]);
      setContinueWatching([]);
    }
  }, [user]);

  const fetchLibrary = async () => {
    try {
      setLoading(true);
      const res = await API.get('/library');
      if (res.data.success) {
        setLibrary(res.data.data);
      }
    } catch (err) {
      console.error('[Library fetch error]', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchPlaylists = async () => {
    try {
      const res = await API.get('/library/playlists');
      if (res.data.success) {
        setPlaylists(res.data.data);
      }
    } catch (err) {
      console.error('[Playlists fetch error]', err);
    }
  };

  const fetchContinueWatching = async () => {
    try {
      const res = await API.get('/library/continue-watching');
      if (res.data.success) {
        setContinueWatching(res.data.data);
      }
    } catch (err) {
      console.error('[Continue Watching fetch error]', err);
    }
  };

  const isSaved = (itemType, itemId) => {
    if (!library) return false;
    const plural = itemType === 'movie' ? 'movies' : itemType === 'anime' ? 'anime' : itemType === 'song' ? 'songs' : 'games';
    return library[plural]?.some(item => item._id === itemId || item.id === itemId) || false;
  };

  const toggleSave = async (itemType, item) => {
    if (!user) {
      alert('Please log in to save this item to your personal library.');
      return false;
    }

    const saved = isSaved(itemType, item._id);
    try {
      if (saved) {
        await API.delete(`/library/${itemType}/${item._id}`);
        const plural = itemType === 'movie' ? 'movies' : itemType === 'anime' ? 'anime' : itemType === 'song' ? 'songs' : 'games';
        setLibrary(prev => ({
          ...prev,
          [plural]: prev[plural].filter(i => i._id !== item._id),
          total: Math.max(0, prev.total - 1)
        }));
        return false;
      } else {
        await API.post('/library', { itemType, itemId: item._id });
        const plural = itemType === 'movie' ? 'movies' : itemType === 'anime' ? 'anime' : itemType === 'song' ? 'songs' : 'games';
        setLibrary(prev => ({
          ...prev,
          [plural]: [item, ...(prev[plural] || [])],
          total: prev.total + 1
        }));
        return true;
      }
    } catch (err) {
      console.error('[Toggle save error]', err);
      return saved;
    }
  };

  const updateProgress = async (itemType, itemId, progressSeconds, durationSeconds, seasonNumber = 1, episodeNumber = 1) => {
    if (!user) return;
    try {
      await API.post('/library/progress', {
        itemType,
        itemId,
        progressSeconds,
        durationSeconds,
        seasonNumber,
        episodeNumber
      });
      fetchContinueWatching();
    } catch (err) {
      // Ignore background progress error
    }
  };

  const createPlaylist = async (title, description = '') => {
    const res = await API.post('/library/playlists', { title, description });
    if (res.data.success) {
      setPlaylists(prev => [res.data.data, ...prev]);
      return res.data.data;
    }
  };

  const addSongToPlaylist = async (playlistId, songId) => {
    const res = await API.put(`/library/playlists/${playlistId}`, { songId, action: 'add' });
    if (res.data.success) {
      setPlaylists(prev => prev.map(p => p._id === playlistId ? res.data.data : p));
    }
  };

  const removeSongFromPlaylist = async (playlistId, songId) => {
    const res = await API.put(`/library/playlists/${playlistId}`, { songId, action: 'remove' });
    if (res.data.success) {
      setPlaylists(prev => prev.map(p => p._id === playlistId ? res.data.data : p));
    }
  };

  const deletePlaylist = async (playlistId) => {
    const res = await API.delete(`/library/playlists/${playlistId}`);
    if (res.data.success) {
      setPlaylists(prev => prev.filter(p => p._id !== playlistId));
    }
  };

  return (
    <LibraryContext.Provider value={{
      library,
      playlists,
      continueWatching,
      loading,
      isSaved,
      toggleSave,
      updateProgress,
      createPlaylist,
      addSongToPlaylist,
      removeSongFromPlaylist,
      deletePlaylist,
      refreshLibrary: fetchLibrary
    }}>
      {children}
    </LibraryContext.Provider>
  );
};

export const useLibrary = () => useContext(LibraryContext);
