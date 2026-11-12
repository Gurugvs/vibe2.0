import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User,
  Film,
  Tv,
  Music,
  Gamepad2,
  Clock,
  ListMusic,
  Plus,
  Trash2,
  Edit3,
  Bookmark,
  LogOut,
  Save,
  Check
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLibrary } from '../../context/LibraryContext';
import MovieCard from '../../components/cards/MovieCard';
import AnimeCard from '../../components/cards/AnimeCard';
import SongCard from '../../components/cards/SongCard';
import GameCard from '../../components/cards/GameCard';
import GlassModal from '../../components/common/GlassModal';
import GlassButton from '../../components/common/GlassButton';

const ProfilePage = () => {
  const { user, logout, updateProfile } = useAuth();
  const {
    library,
    playlists,
    continueWatching,
    createPlaylist,
    deletePlaylist,
    refreshLibrary
  } = useLibrary();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('movies');
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [isNewPlaylistOpen, setIsNewPlaylistOpen] = useState(false);

  // Profile Edit State
  const [name, setName] = useState(user?.name || '');
  const [avatar, setAvatar] = useState(user?.avatar || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [saveLoading, setSaveLoading] = useState(false);

  // New Playlist State
  const [playlistTitle, setPlaylistTitle] = useState('');
  const [playlistDesc, setPlaylistDesc] = useState('');

  useEffect(() => {
    if (!user) {
      navigate('/login');
    } else {
      setName(user.name);
      setAvatar(user.avatar);
      setBio(user.bio);
      refreshLibrary();
    }
  }, [user]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setSaveLoading(true);
    try {
      await updateProfile({ name, avatar, bio });
      setIsEditProfileOpen(false);
    } catch (err) {
      alert('Failed to update profile');
    } finally {
      setSaveLoading(false);
    }
  };

  const handleCreatePlaylist = async (e) => {
    e.preventDefault();
    if (!playlistTitle.trim()) return;
    try {
      await createPlaylist(playlistTitle, playlistDesc);
      setPlaylistTitle('');
      setPlaylistDesc('');
      setIsNewPlaylistOpen(false);
    } catch (err) {
      alert('Could not create playlist');
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen pb-36 w-full px-4 sm:px-8 lg:px-12 xl:px-16 pt-24 sm:pt-28 space-y-10">
      {/* USER PROFILE HEADER CARD */}
      <div className="liquid-glass-elevated rounded-3xl p-6 sm:p-8 border border-white/15 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left">
          {/* Avatar */}
          <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border-2 border-amber-400 shadow-glow-gold flex-shrink-0">
            <img
              src={user.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80'}
              alt={user.name}
              className="w-full h-full object-cover"
            />
          </div>

          {/* User Details */}
          <div className="flex-1 space-y-2">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <h1 className="text-2xl sm:text-3xl font-black text-white">{user.name}</h1>
              <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase bg-amber-400/20 text-amber-300 border border-amber-400/30">
                {user.role}
              </span>
            </div>

            <p className="text-xs sm:text-sm text-white/50">{user.email}</p>
            <p className="text-xs sm:text-sm text-white/70 max-w-xl leading-relaxed">
              {user.bio || 'Entertainment enthusiast on VIBE.'}
            </p>

            {/* Actions */}
            <div className="flex items-center justify-center sm:justify-start gap-3 pt-3">
              <button
                onClick={() => setIsEditProfileOpen(true)}
                className="px-4 py-2 rounded-xl liquid-glass text-xs font-semibold text-white hover:bg-white/10 flex items-center gap-1.5 transition-all"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit Profile</span>
              </button>

              <button
                onClick={logout}
                className="px-4 py-2 rounded-xl liquid-glass text-xs font-semibold text-red-400 hover:bg-red-500/10 flex items-center gap-1.5 transition-all"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>

          {/* Stats Badges */}
          <div className="flex sm:flex-col gap-3 justify-center">
            <div className="liquid-glass px-4 py-2.5 rounded-2xl text-center border border-white/10 min-w-[90px]">
              <span className="text-[10px] text-white/40 uppercase font-bold block">SAVED</span>
              <span className="text-lg font-black text-amber-400">{library.total || 0}</span>
            </div>
            <div className="liquid-glass px-4 py-2.5 rounded-2xl text-center border border-white/10 min-w-[90px]">
              <span className="text-[10px] text-white/40 uppercase font-bold block">PLAYLISTS</span>
              <span className="text-lg font-black text-white">{playlists.length}</span>
            </div>
          </div>
        </div>
      </div>

      {/* MY LIBRARY NAVIGATION TABS */}
      <div>
        <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-6 overflow-x-auto gap-4">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('movies')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                activeTab === 'movies' ? 'bg-[#D21319] text-white shadow-lg' : 'liquid-glass text-white/60 hover:text-white'
              }`}
            >
              <Film className="w-4 h-4" />
              <span>Movies ({library.movies?.length || 0})</span>
            </button>

            <button
              onClick={() => setActiveTab('anime')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                activeTab === 'anime' ? 'bg-[#D41514] text-white shadow-lg' : 'liquid-glass text-white/60 hover:text-white'
              }`}
            >
              <Tv className="w-4 h-4" />
              <span>Anime ({library.anime?.length || 0})</span>
            </button>

            <button
              onClick={() => setActiveTab('music')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                activeTab === 'music' ? 'bg-[#E10600] text-white shadow-lg' : 'liquid-glass text-white/60 hover:text-white'
              }`}
            >
              <Music className="w-4 h-4" />
              <span>Songs ({library.songs?.length || 0})</span>
            </button>

            <button
              onClick={() => setActiveTab('games')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                activeTab === 'games' ? 'bg-[#A31C1B] text-white shadow-lg' : 'liquid-glass text-white/60 hover:text-white'
              }`}
            >
              <Gamepad2 className="w-4 h-4" />
              <span>Games ({library.games?.length || 0})</span>
            </button>

            <button
              onClick={() => setActiveTab('playlists')}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                activeTab === 'playlists' ? 'bg-[#FFC900] text-black shadow-lg' : 'liquid-glass text-white/60 hover:text-white'
              }`}
            >
              <ListMusic className="w-4 h-4" />
              <span>Playlists ({playlists.length})</span>
            </button>
          </div>

          {activeTab === 'playlists' && (
            <button
              onClick={() => setIsNewPlaylistOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-400 text-black text-xs font-bold whitespace-nowrap shadow hover:bg-amber-300"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>New Playlist</span>
            </button>
          )}
        </div>

        {/* TAB CONTENTS */}
        {activeTab === 'movies' && (
          <div>
            {library.movies?.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {library.movies.map((movie) => (
                  <MovieCard key={movie._id} movie={movie} className="w-full" />
                ))}
              </div>
            ) : (
              <div className="text-center py-16 liquid-glass rounded-3xl border border-white/10">
                <Bookmark className="w-10 h-10 text-white/30 mx-auto mb-2" />
                <p className="text-sm font-bold text-white">Your movie watchlist is empty</p>
                <p className="text-xs text-white/50 mt-1">Explore movies and click the bookmark icon to save titles.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'anime' && (
          <div>
            {library.anime?.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {library.anime.map((anime) => (
                  <AnimeCard key={anime._id} anime={anime} className="w-full" />
                ))}
              </div>
            ) : (
              <div className="text-center py-16 liquid-glass rounded-3xl border border-white/10">
                <Bookmark className="w-10 h-10 text-white/30 mx-auto mb-2" />
                <p className="text-sm font-bold text-white">Your anime watchlist is empty</p>
                <p className="text-xs text-white/50 mt-1">Explore the Crimson Anime zone to save series.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'music' && (
          <div>
            {library.songs?.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {library.songs.map((song) => (
                  <SongCard key={song._id} song={song} playlistContext={library.songs} className="w-full" />
                ))}
              </div>
            ) : (
              <div className="text-center py-16 liquid-glass rounded-3xl border border-white/10">
                <Music className="w-10 h-10 text-white/30 mx-auto mb-2" />
                <p className="text-sm font-bold text-white">No saved tracks yet</p>
                <p className="text-xs text-white/50 mt-1">Save your favorite songs from the Music section.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'games' && (
          <div>
            {library.games?.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {library.games.map((game) => (
                  <GameCard key={game._id} game={game} className="w-full" />
                ))}
              </div>
            ) : (
              <div className="text-center py-16 liquid-glass rounded-3xl border border-white/10">
                <Gamepad2 className="w-10 h-10 text-white/30 mx-auto mb-2" />
                <p className="text-sm font-bold text-white">No games in your collection</p>
                <p className="text-xs text-white/50 mt-1">Explore and bookmark games for instant access.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'playlists' && (
          <div>
            {playlists.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {playlists.map((pl) => (
                  <div
                    key={pl._id}
                    className="liquid-glass rounded-2xl p-4 border border-white/10 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="text-base font-bold text-white truncate">{pl.title}</h4>
                        <button
                          onClick={() => deletePlaylist(pl._id)}
                          className="p-1 rounded-lg text-white/40 hover:text-red-400 hover:bg-white/10"
                          title="Delete Playlist"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                      <p className="text-xs text-white/50 line-clamp-2 mb-3">
                        {pl.description || 'Custom VIBE playlist'}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-white/10 flex items-center justify-between text-xs text-white/60">
                      <span>{pl.songs?.length || 0} tracks</span>
                      <span className="text-amber-400 font-semibold">VIBE Collection</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-16 liquid-glass rounded-3xl border border-white/10">
                <ListMusic className="w-10 h-10 text-white/30 mx-auto mb-2" />
                <p className="text-sm font-bold text-white">No custom playlists created</p>
                <p className="text-xs text-white/50 mt-1">Click "New Playlist" above to start your first playlist.</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* EDIT PROFILE MODAL */}
      <GlassModal
        isOpen={isEditProfileOpen}
        onClose={() => setIsEditProfileOpen(false)}
        title="Edit Profile"
      >
        <form onSubmit={handleUpdateProfile} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1.5">
              Display Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl liquid-glass text-sm text-white focus:outline-none focus:ring-1 focus:ring-amber-400"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1.5">
              Avatar Image URL
            </label>
            <input
              type="url"
              value={avatar}
              onChange={(e) => setAvatar(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl liquid-glass text-sm text-white focus:outline-none focus:ring-1 focus:ring-amber-400"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1.5">
              Bio
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl liquid-glass text-sm text-white focus:outline-none focus:ring-1 focus:ring-amber-400"
            />
          </div>

          <div className="flex justify-end gap-3 pt-3">
            <button
              type="button"
              onClick={() => setIsEditProfileOpen(false)}
              className="px-4 py-2 rounded-xl liquid-glass text-xs font-semibold text-white"
            >
              Cancel
            </button>
            <GlassButton type="submit" loading={saveLoading} size="sm">
              Save Changes
            </GlassButton>
          </div>
        </form>
      </GlassModal>

      {/* CREATE PLAYLIST MODAL */}
      <GlassModal
        isOpen={isNewPlaylistOpen}
        onClose={() => setIsNewPlaylistOpen(false)}
        title="Create New Playlist"
      >
        <form onSubmit={handleCreatePlaylist} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1.5">
              Playlist Title
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Midnight Beats or Weekend Movie Night"
              value={playlistTitle}
              onChange={(e) => setPlaylistTitle(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl liquid-glass text-sm text-white focus:outline-none focus:ring-1 focus:ring-amber-400"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1.5">
              Description (Optional)
            </label>
            <textarea
              rows={3}
              placeholder="Give your playlist a vibe..."
              value={playlistDesc}
              onChange={(e) => setPlaylistDesc(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl liquid-glass text-sm text-white focus:outline-none focus:ring-1 focus:ring-amber-400"
            />
          </div>

          <div className="flex justify-end gap-3 pt-3">
            <button
              type="button"
              onClick={() => setIsNewPlaylistOpen(false)}
              className="px-4 py-2 rounded-xl liquid-glass text-xs font-semibold text-white"
            >
              Cancel
            </button>
            <GlassButton type="submit" size="sm">
              Create Playlist
            </GlassButton>
          </div>
        </form>
      </GlassModal>
    </div>
  );
};

export default ProfilePage;
