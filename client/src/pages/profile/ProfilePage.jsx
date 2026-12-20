import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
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
  Check,
  Sliders,
  Volume2,
  VolumeX,
  Sparkles,
  CheckCircle2,
  Eye,
  Film as FilmIcon,
  Radio,
  Camera,
  Upload
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLibrary } from '../../context/LibraryContext';
import MovieCard from '../../components/cards/MovieCard';
import AnimeCard from '../../components/cards/AnimeCard';
import SongCard from '../../components/cards/SongCard';
import GameCard from '../../components/cards/GameCard';
import GlassModal from '../../components/common/GlassModal';
import GlassButton from '../../components/common/GlassButton';
import { ThemeStudioPanel } from '../../components/common/ThemeSelector';

const PRESET_AVATARS = [
  'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1527980965255-d3b416303d12?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=300&q=80',
  'https://images.unsplash.com/photo-1566492031773-4f4e44671857?auto=format&fit=crop&w=300&q=80'
];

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
  const [searchParams, setSearchParams] = useSearchParams();

  const tabQuery = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState(tabQuery === 'settings' ? 'settings' : 'movies');
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [isNewPlaylistOpen, setIsNewPlaylistOpen] = useState(false);

  // Playback & Experience Preferences State
  const [prefTrailerAudio, setPrefTrailerAudio] = useState(() => {
    return localStorage.getItem('vibe_autoplay_trailer_audio') !== 'false';
  });
  const [prefShowTrailerBtn, setPrefShowTrailerBtn] = useState(() => {
    return localStorage.getItem('vibe_show_trailer_sound_btn') === 'true';
  });
  const [prefAmbientVideo, setPrefAmbientVideo] = useState(() => {
    return localStorage.getItem('vibe_ambient_trailer_video') !== 'false';
  });
  const [savedFeedback, setSavedFeedback] = useState('');

  const handleTogglePref = (key, val, setter) => {
    setter(val);
    localStorage.setItem(key, String(val));
    window.dispatchEvent(new CustomEvent('vibe-settings-updated', { detail: { [key]: val } }));
    setSavedFeedback(key);
    setTimeout(() => setSavedFeedback(''), 2500);
  };

  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab === 'songs') {
      setActiveTab('music');
    } else if (tab && ['movies', 'anime', 'music', 'games', 'playlists', 'settings'].includes(tab)) {
      setActiveTab(tab);
    }
  }, [searchParams]);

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
    <div className="min-h-screen pb-36 w-full px-4 sm:px-8 lg:px-12 xl:px-16 pt-24 sm:pt-28 space-y-8">
      {/* USER PROFILE HEADER CARD */}
      <div className="liquid-glass-elevated rounded-3xl p-6 sm:p-8 border border-white/15 relative overflow-hidden">
        {/* Ambient Header Glow */}
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-amber-400/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-[#39FF88]/10 blur-3xl pointer-events-none" />
        <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-amber-400/40 to-transparent" />

        <div className="relative z-10 flex flex-col lg:flex-row items-center lg:items-center justify-between gap-6 text-center lg:text-left">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            {/* Avatar with Edit Icon Button */}
            <div className="relative flex-shrink-0 group">
              <button
                type="button"
                onClick={() => setIsEditProfileOpen(true)}
                className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border-2 border-amber-400 shadow-glow-gold block cursor-pointer focus:outline-none"
                title="Change Profile Picture"
              >
                <img
                  src={user.avatar || PRESET_AVATARS[0]}
                  alt={user.name}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Camera className="w-6 h-6 text-amber-400" />
                </div>
              </button>
              <button
                type="button"
                onClick={() => setIsEditProfileOpen(true)}
                className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-amber-400 hover:bg-amber-300 text-black border-2 border-[#0B0E14] flex items-center justify-center shadow-lg transition-transform hover:scale-110 active:scale-95 cursor-pointer"
                title="Edit Profile Avatar"
              >
                <Camera className="w-4 h-4" />
              </button>
            </div>

            {/* User Details */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">{user.name}</h1>
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase bg-amber-400/20 text-amber-300 border border-amber-400/30">
                  {user.role}
                </span>
              </div>

              <p className="text-xs sm:text-sm text-white/50">{user.email}</p>
              <p className="text-xs sm:text-sm text-white/70 max-w-xl leading-relaxed">
                {user.bio || 'Entertainment enthusiast on VIBE.'}
              </p>

              {/* Actions */}
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5 pt-2">
                <button
                  onClick={() => setIsEditProfileOpen(true)}
                  className="px-4 py-2 rounded-xl liquid-glass text-xs font-semibold text-white hover:bg-white/10 flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Edit Profile</span>
                </button>

                <button
                  onClick={logout}
                  className="px-4 py-2 rounded-xl liquid-glass text-xs font-semibold text-red-400 hover:bg-red-500/10 flex items-center gap-1.5 transition-all cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MY LIBRARY & PREFERENCES NAVIGATION TABS */}
      <div>
        <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-6 overflow-x-auto gap-4">
          <div className="relative overflow-hidden inline-flex items-center gap-1 p-1.5 rounded-2xl liquid-glass-living border border-white/20">
            {/* Continuous Liquid Glass Sheen Sweep Across the Bar */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 w-1/3 bg-gradient-to-r from-transparent via-white/15 to-transparent"
              style={{ animation: 'glassSheenSweep 5s ease-in-out infinite' }}
            />
            {[
              { id: 'movies', label: `Movies (${library.movies?.length || 0})`, icon: Film, accent: '#EF4444' },
              { id: 'anime', label: `Anime (${library.anime?.length || 0})`, icon: Tv, accent: '#F43F5E' },
              { id: 'music', label: `Songs (${library.songs?.length || 0})`, icon: Music, accent: '#A855F7' },
              { id: 'games', label: `Games (${library.games?.length || 0})`, icon: Gamepad2, accent: '#22D3EE' },
              { id: 'playlists', label: `Playlists (${playlists.length})`, icon: ListMusic, accent: '#FFC900' },
              { id: 'settings', label: 'Settings', icon: Sliders, accent: '#39FF88' }
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => { setActiveTab(tab.id); setSearchParams({ tab: tab.id }); }}
                  className={`group relative z-10 flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all duration-300 cursor-pointer active:scale-95 ${
                    isActive
                      ? 'text-white'
                      : 'text-white/55 hover:text-white'
                  }`}
                  style={
                    isActive
                      ? {
                          background: `radial-gradient(circle at center, ${tab.accent}30 0%, transparent 75%)`,
                          textShadow: `0 0 14px ${tab.accent}90`
                        }
                      : undefined
                  }
                >
                  <Icon
                    className="w-4 h-4 transition-transform duration-300 group-hover:scale-110"
                    style={{
                      color: isActive ? tab.accent : undefined,
                      filter: isActive ? `drop-shadow(0 0 6px ${tab.accent})` : undefined
                    }}
                  />
                  <span className="whitespace-nowrap">{tab.label}</span>
                  {/* Subtle Liquid Glow Indicator Under Active Tab */}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0.5 inset-x-3 h-0.5 rounded-full transition-all duration-300"
                      style={{
                        backgroundColor: tab.accent,
                        boxShadow: `0 0 10px ${tab.accent}`
                      }}
                    />
                  )}
                </button>
              );
            })}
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
                <Bookmark className="w-10 h-10 text-white/60 mx-auto mb-2" />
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
                <Bookmark className="w-10 h-10 text-white/60 mx-auto mb-2" />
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
                <Music className="w-10 h-10 text-white/60 mx-auto mb-2" />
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
                <Gamepad2 className="w-10 h-10 text-white/60 mx-auto mb-2" />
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
                          className="p-1 rounded-lg text-white/60 hover:text-red-400 hover:bg-white/10"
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
                <ListMusic className="w-10 h-10 text-white/60 mx-auto mb-2" />
                <p className="text-sm font-bold text-white">No custom playlists created</p>
                <p className="text-xs text-white/50 mt-1">Click "New Playlist" above to start your first playlist.</p>
              </div>
            )}
          </div>
        )}

        {/* SETTINGS & PLAYBACK PREFERENCES TAB */}
        {activeTab === 'settings' && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
            {/* LEFT COLUMN: THEME & APPEARANCE STUDIO (7 cols) */}
            <div className="xl:col-span-7">
              <ThemeStudioPanel />
            </div>

            {/* RIGHT COLUMN: DYNAMIC ISLAND PLAYBACK & EXPERIENCE (5 cols) */}
            <div className="xl:col-span-5 space-y-5">
              {/* Dynamic Island Status Header Pill */}
              <div className="flex justify-center sm:justify-between items-center rounded-full bg-[#090B10]/95 backdrop-blur-2xl px-5 py-3 border border-white/15 shadow-[0_12px_36px_rgba(0,0,0,0.75)] relative overflow-hidden">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 inset-x-8 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent"
                />
                <div className="flex items-center gap-3">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-smooth-aura absolute inline-flex h-full w-full rounded-full bg-[#39FF88] opacity-75" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#39FF88]" />
                  </span>
                  <div>
                    <h3 className="text-sm sm:text-base font-black text-white leading-tight">
                      Playback & Experience
                    </h3>
                    <p className="text-[11px] text-white/50">
                      Movies, Games & Anime Trailer Controls
                    </p>
                  </div>
                </div>

                {savedFeedback && (
                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#39FF88]/20 border border-[#39FF88]/40 text-[#39FF88] text-[11px] font-bold animate-login-card-enter whitespace-nowrap">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Synced</span>
                  </div>
                )}
              </div>

              {/* DYNAMIC ISLAND CONTROL CAPSULE */}
              <div className="rounded-[28px] bg-[#090B10]/90 backdrop-blur-2xl p-5 sm:p-6 border border-white/15 shadow-[0_20px_50px_rgba(0,0,0,0.8)] space-y-3.5 relative overflow-hidden">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 inset-x-12 h-px bg-gradient-to-r from-transparent via-[#39FF88]/40 to-transparent"
                />
                <div className="flex items-center justify-between pb-3 border-b border-white/10">
                  <div className="flex items-center gap-2">
                    <Film className="w-4 h-4 text-amber-400" />
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                      Trailer Engine
                    </h4>
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400/90 bg-amber-400/10 px-2.5 py-0.5 rounded-full border border-amber-400/25">
                    Movies • Games • Anime
                  </span>
                </div>

                {[
                  {
                    key: 'vibe_ambient_trailer_video',
                    title: 'Background Trailer Playback',
                    desc: 'Play or stop background video trailers on Movie, Game, and Anime pages.',
                    enabled: prefAmbientVideo,
                    setter: setPrefAmbientVideo,
                    onLabel: 'Playing',
                    offLabel: 'Stopped',
                    icon: Sparkles,
                    iconColor: 'text-amber-400'
                  },
                  {
                    key: 'vibe_autoplay_trailer_audio',
                    title: 'Background Trailer Audio',
                    desc: 'Unmute or mute background trailer audio across Movie, Game, and Anime pages.',
                    enabled: prefTrailerAudio,
                    setter: setPrefTrailerAudio,
                    onLabel: 'Unmuted',
                    offLabel: 'Muted',
                    icon: prefTrailerAudio ? Volume2 : VolumeX,
                    iconColor: prefTrailerAudio ? 'text-[#39FF88]' : 'text-white/50'
                  },
                  {
                    key: 'vibe_show_trailer_sound_btn',
                    title: 'Show Trailer Audio Button',
                    desc: 'Display the floating Unmute / Mute button in the top-right header of movie pages.',
                    enabled: prefShowTrailerBtn,
                    setter: setPrefShowTrailerBtn,
                    onLabel: 'Visible',
                    offLabel: 'Hidden',
                    icon: Eye,
                    iconColor: 'text-sky-400'
                  }
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.key}
                      onClick={() => handleTogglePref(item.key, !item.enabled, item.setter)}
                      className={`group flex items-center justify-between gap-4 p-4 rounded-2xl border transition-all duration-300 cursor-pointer ${
                        item.enabled
                          ? 'bg-white/[0.06] border-[#39FF88]/30 shadow-[0_8px_24px_rgba(57,255,136,0.08)]'
                          : 'bg-white/[0.025] border-white/10 hover:bg-white/[0.05] hover:border-white/20'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Icon className={`w-4 h-4 ${item.iconColor}`} />
                          <span className="text-sm font-bold text-white">{item.title}</span>
                          <span
                            className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold border transition-colors ${
                              item.enabled
                                ? 'bg-[#39FF88]/15 text-[#39FF88] border-[#39FF88]/30'
                                : 'bg-white/10 text-white/55 border-white/15'
                            }`}
                          >
                            {item.enabled ? item.onLabel : item.offLabel}
                          </span>
                        </div>
                        <p className="text-xs text-white/55 leading-relaxed">
                          {item.desc}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleTogglePref(item.key, !item.enabled, item.setter);
                        }}
                        className={`w-12 h-7 rounded-full p-1 transition-all duration-300 relative flex-shrink-0 cursor-pointer ${
                          item.enabled
                            ? 'bg-[#39FF88] shadow-[0_0_16px_rgba(57,255,136,0.45)]'
                            : 'bg-white/20'
                        }`}
                        aria-label={`Toggle ${item.title}`}
                      >
                        <div
                          className={`w-5 h-5 rounded-full bg-[#090B10] shadow-md transition-transform duration-300 ease-out ${
                            item.enabled ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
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

          {/* Avatar Preview & Upload / Presets */}
          <div className="p-4 rounded-2xl bg-white/[0.03] border border-white/10 space-y-3">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-amber-400 flex-shrink-0 bg-black">
                <img
                  src={avatar || PRESET_AVATARS[0]}
                  alt="Avatar Preview"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 space-y-1.5">
                <span className="text-xs font-bold text-white block">Profile Avatar Icon</span>
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-400/20 hover:bg-amber-400/30 text-amber-300 border border-amber-400/30 text-xs font-bold cursor-pointer transition-colors">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Upload Image</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
                      if (!allowedTypes.includes(file.type)) {
                        alert('Please select a valid image file (JPEG, PNG, WebP, or GIF).');
                        return;
                      }
                      if (file.size > 2 * 1024 * 1024) {
                        alert('Avatar image must be 2 MB or smaller.');
                        return;
                      }
                      const reader = new FileReader();
                      reader.onloadend = () => {
                        if (typeof reader.result === 'string') {
                          setAvatar(reader.result);
                        }
                      };
                      reader.readAsDataURL(file);
                    }}
                  />
                </label>
              </div>
            </div>

            {/* Quick Preset Avatars */}
            <div>
              <span className="text-[11px] font-semibold text-white/50 block mb-2">Or choose a preset icon:</span>
              <div className="flex items-center gap-2.5 flex-wrap">
                {PRESET_AVATARS.map((presetUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setAvatar(presetUrl)}
                    className={`w-10 h-10 rounded-full overflow-hidden border-2 transition-all cursor-pointer ${
                      avatar === presetUrl
                        ? 'border-amber-400 scale-110 shadow-[0_0_12px_rgba(251,191,36,0.5)]'
                        : 'border-white/15 opacity-70 hover:opacity-100 hover:border-white/40'
                    }`}
                  >
                    <img src={presetUrl} alt={`Preset ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-white/70 mb-1.5">
              Avatar Image URL
            </label>
            <input
              type="text"
              placeholder="https://..."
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
