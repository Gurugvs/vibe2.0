import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Music, Play, Pause, Disc, Mic2, Radio, Sparkles, Search, Clock, Volume2, ListMusic } from 'lucide-react';
import API from '../../services/api';
import { useMusicPlayer, getYouTubeMusicId } from '../../context/MusicPlayerContext';
import { useLibrary } from '../../context/LibraryContext';
import SongCard from '../../components/cards/SongCard';
import CategoryFilter from '../../components/common/CategoryFilter';
import ContentCarousel from '../../components/common/ContentCarousel';
import GlassModal from '../../components/common/GlassModal';
import { CardSkeleton } from '../../components/common/LoadingSkeleton';
import SafeImage from '../../components/common/SafeImage';

const MUSIC_GENRES = [
  'Tamil', 'English', 'Hindi', 'Hip-Hop', 'Pop',
  'Rock', 'Classical', 'Electronic', 'Jazz', 'Indie', 'Lo-fi'
];

const MusicPage = () => {
  const { currentTrack, isPlaying, playTrack, togglePlay } = useMusicPlayer();
  const { playlists } = useLibrary();

  const [searchParams] = useSearchParams();
  const [songs, setSongs] = useState([]);
  const [trendingSongs, setTrendingSongs] = useState([]);
  const [artists, setArtists] = useState([]);
  const [albums, setAlbums] = useState([]);
  const [selectedAlbum, setSelectedAlbum] = useState(null);
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [search, setSearch] = useState(() => searchParams.get('search') || '');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const querySearch = searchParams.get('search') || '';
    if (querySearch !== search) {
      setSearch(querySearch);
      fetchSongs(querySearch);
      return;
    }
    fetchSongs();
  }, [selectedGenre, searchParams]);

  useEffect(() => {
    const fetchArtistsAndAlbums = async () => {
      try {
        const [artistsRes, albumsRes] = await Promise.all([
          API.get('/music/artists'),
          API.get('/music/albums')
        ]);
        if (artistsRes.data.success) setArtists(artistsRes.data.data);
        if (albumsRes.data.success) setAlbums(albumsRes.data.data);
      } catch (err) {
        // Ignore
      }
    };
    fetchArtistsAndAlbums();
  }, []);

  const fetchSongs = async (overrideSearch) => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      const activeSearch = overrideSearch !== undefined ? overrideSearch : search;
      if (selectedGenre !== 'All') params.append('genre', selectedGenre);
      if (activeSearch) params.append('search', activeSearch);

      const res = await API.get(`/music/songs?${params.toString()}`);
      if (res.data.success) {
        setSongs(res.data.data);
        if (trendingSongs.length === 0) {
          setTrendingSongs(res.data.data.slice(0, 10));
        }
      }
    } catch (err) {
      console.error('[Music Fetch Error]', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchSongs();
  };

  const topSong = trendingSongs[0] || songs[0];
  const heroSong = (currentTrack && isPlaying) ? currentTrack : topSong;
  const heroYtId = getYouTubeMusicId(heroSong?.audioUrl || heroSong?.videoUrl);
  const autoplayVideo = localStorage.getItem('vibe_ambient_trailer_video') !== 'false';
  const isTopSongPlaying = currentTrack && heroSong && currentTrack._id === heroSong._id && isPlaying;

  return (
    <div className="min-h-screen pb-36 w-full">
      {/* MUSIC HERO SECTION (Deep Violet & Purple #A855F7) */}
      {heroSong && (
        <section className="relative w-full h-[54vh] sm:h-[62vh] min-h-[440px] max-h-[640px] overflow-hidden flex items-center bg-[#0E0B14]">
          {/* Ambient Glowing Fallback */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#0E0B14] via-[#1a0f28] to-[#0E0B14] overflow-hidden">
            <div className="absolute w-[600px] h-[600px] rounded-full blur-3xl opacity-30 bg-[#A855F7] -top-32 -left-20" />
            <div className="absolute w-[500px] h-[500px] rounded-full blur-3xl opacity-20 bg-[#A855F7] -bottom-32 right-10" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(168,85,247,0.08)_1px,transparent_1px)] bg-[size:24px_24px] opacity-60" />
          </div>

          {heroSong.coverUrl && (
            <img
              src={heroSong.coverUrl}
              alt={heroSong.title}
              referrerPolicy="no-referrer"
              onError={(e) => { e.currentTarget.style.display = 'none'; }}
              className="absolute inset-0 w-full h-full object-cover object-center blur-md opacity-25 scale-105"
            />
          )}

          {/* Background Music Video (Plays only when user clicks a song; audio is handled by MusicPlayerContext) */}
          {autoplayVideo && isPlaying && currentTrack && heroYtId && (
            <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
              <iframe
                key={heroYtId}
                src={`https://www.youtube-nocookie.com/embed/${heroYtId}?autoplay=1&mute=1&loop=1&playlist=${heroYtId}&controls=0&showinfo=0&rel=0&modestbranding=1&iv_load_policy=3&playsinline=1`}
                title={`${heroSong.title} background stream`}
                allow="autoplay; encrypted-media"
                referrerPolicy="strict-origin-when-cross-origin"
                className="w-[140vw] h-[140vh] -ml-[20vw] -mt-[20vh] sm:w-[115vw] sm:h-[115vh] sm:-ml-[7.5vw] sm:-mt-[7.5vh] object-cover opacity-55"
              />
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-[#0E0B14] via-[#0E0B14]/75 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0E0B14] via-[#0E0B14]/55 to-transparent" />

          <div className="relative w-full px-4 sm:px-8 lg:px-12 xl:px-16 flex flex-col justify-center pt-6 pb-4 z-10">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
              <div className="w-36 sm:w-48 aspect-square rounded-2xl overflow-hidden liquid-glass-elevated border border-white/20 shadow-2xl flex-shrink-0">
                <SafeImage
                  src={heroSong.coverUrl}
                  alt={heroSong.title}
                  type="music"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="space-y-3 max-w-xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full liquid-glass border border-[#A855F7]/40 text-[#A855F7] text-xs font-bold tracking-wider uppercase">
                  <Radio className="w-3.5 h-3.5" />
                  <span>{isTopSongPlaying ? 'NOW STREAMING' : 'SPOTLIGHT STREAM'}</span>
                </div>

                <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight drop-shadow-md">
                  {heroSong.title}
                </h1>

                <p className="text-base sm:text-lg font-bold text-white/70">
                  {heroSong.artist} • <span className="font-normal text-white/50">{heroSong.album}</span>
                </p>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    onClick={() => {
                      if (currentTrack?._id === heroSong._id) {
                        togglePlay();
                      } else {
                        playTrack(heroSong, songs);
                      }
                    }}
                    className="px-6 py-3 rounded-2xl bg-[#A855F7] hover:bg-[#B96DF8] text-white font-extrabold text-sm sm:text-base flex items-center gap-2 shadow-lg transition-all active:scale-95"
                  >
                    {isTopSongPlaying ? (
                      <>
                        <Pause className="w-5 h-5 fill-white" />
                        <span>Pause Streaming</span>
                      </>
                    ) : (
                      <>
                        <Play className="w-5 h-5 fill-white ml-0.5" />
                        <span>Stream Now</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* FILTER & DISCOVERY BAR (Full Browser Width) */}
      <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 space-y-8 mt-6">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
          <CategoryFilter
            categories={MUSIC_GENRES}
            selectedCategory={selectedGenre}
            onSelectCategory={setSelectedGenre}
          />

          <form onSubmit={handleSearchSubmit} className="relative sm:w-56">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
            <input
              type="text"
              placeholder="Search tracks or artists..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 rounded-xl liquid-glass text-xs text-white placeholder-white/40 focus:outline-none focus:ring-1 focus:ring-[#A855F7]"
            />
          </form>
        </div>

        {/* TRENDING SONGS CAROUSEL */}
        {trendingSongs.length > 0 && selectedGenre === 'All' && !search && (
          <ContentCarousel
            title="Trending Music"
            subtitle="Top streamed tracks this week on VIBE"
          >
            {trendingSongs.map((song) => (
              <SongCard key={song._id} song={song} playlistContext={trendingSongs} />
            ))}
          </ContentCarousel>
        )}

        {/* FEATURED ALBUMS & SOUNDTRACKS */}
        {albums.length > 0 && selectedGenre === 'All' && !search && (
          <div className="pt-2">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2">
                  <Disc className="w-5 h-5 text-[#A855F7]" />
                  <span>Albums & Soundtracks</span>
                </h3>
                <p className="text-xs text-[#C0C0C0] mt-0.5">Original motion picture soundtracks and curated studio albums</p>
              </div>
              <span className="text-xs font-mono text-[#A855F7] font-bold">{albums.length} Albums</span>
            </div>

            <div className="flex flex-wrap gap-4">
              {albums.map((album) => {
                const trackCount = album.songs?.length || 0;
                const isLetterboxedYtThumb = /(img\.youtube\.com|i\d*\.ytimg\.com)\/vi\/.*\/(hqdefault|sddefault|default)\.jpg/i.test(album.coverUrl || '');
                return (
                  <div
                    key={album._id}
                    onClick={() => setSelectedAlbum(album)}
                    className="w-40 sm:w-48 flex-shrink-0 liquid-glass rounded-2xl p-2.5 border border-white/10 hover:border-[#A855F7]/40 transition-all group cursor-pointer flex flex-col justify-between"
                  >
                    <div className="relative aspect-square rounded-xl overflow-hidden mb-2.5 bg-black/60 shadow-lg">
                      <img
                        src={album.coverUrl}
                        alt={album.title}
                        className={`w-full h-full object-cover transition-transform duration-500 ${
                          isLetterboxedYtThumb
                            ? 'scale-[1.42] group-hover:scale-[1.52]'
                            : 'group-hover:scale-105'
                        }`}
                      />
                      <div className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-black/75 backdrop-blur-md text-[10px] font-mono font-bold text-purple-300 border border-white/15">
                        {album.releaseYear || 2025}
                      </div>

                      {trackCount > 0 && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            playTrack(album.songs[0], album.songs);
                          }}
                          className="absolute bottom-2.5 right-2.5 w-9 h-9 rounded-full bg-[#A855F7] text-white flex items-center justify-center shadow-xl opacity-0 group-hover:opacity-100 transition-opacity hover:scale-110 active:scale-95"
                          title="Play Album"
                        >
                          <Play className="w-4 h-4 fill-white ml-0.5" />
                        </button>
                      )}
                    </div>

                    <div className="space-y-1">
                      <h4 className="text-xs sm:text-sm font-bold text-white truncate group-hover:text-purple-300 transition-colors">
                        {album.title}
                      </h4>
                      <p className="text-[11px] text-[#C0C0C0] truncate">{album.artist}</p>
                      <div className="pt-2 flex items-center justify-between text-[10px] font-mono text-white/50 border-t border-white/10 mt-1">
                        <span>{album.genre}</span>
                        <span className="text-purple-300 font-bold">{trackCount} {trackCount === 1 ? 'Song' : 'Songs'}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* POPULAR ARTISTS */}
        {artists.length > 0 && selectedGenre === 'All' && !search && (
          <div className="pt-4">
            <h3 className="text-xl sm:text-2xl font-bold text-white mb-4">
              Featured Artists
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4">
              {artists.map((artist) => (
                <button
                  key={artist._id}
                  type="button"
                  onClick={() => {
                    setSearch(artist.name);
                    fetchSongs(artist.name);
                  }}
                  className="liquid-glass rounded-2xl p-4 text-center hover:-translate-y-1 transition-all group cursor-pointer w-full"
                >
                  <img
                    src={artist.avatarUrl}
                    alt={artist.name}
                    className="w-24 h-24 rounded-full mx-auto object-cover mb-3 shadow-lg group-hover:scale-105 transition-transform"
                  />
                  <h4 className="text-sm font-bold text-white truncate">{artist.name}</h4>
                  <p className="text-[11px] text-[#C0C0C0] truncate mt-0.5">{artist.genres?.join(', ')}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ALL TRACKS GRID */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl sm:text-2xl font-bold text-white">
              {selectedGenre === 'All' ? 'All Songs' : `${selectedGenre} Tracks`}
            </h2>
            <span className="text-xs text-[#C0C0C0]">
              Showing {songs.length} tracks
            </span>
          </div>

          {loading ? (
            <div className="flex flex-wrap gap-4">
              {Array(8).fill(0).map((_, i) => (
                <div key={i} className="w-40 sm:w-48 flex-shrink-0">
                  <CardSkeleton />
                </div>
              ))}
            </div>
          ) : songs.length > 0 ? (
            <div className="flex flex-wrap gap-4">
              {songs.map((song) => (
                <SongCard key={song._id} song={song} playlistContext={songs} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 liquid-glass rounded-3xl border border-white/10">
              <Music className="w-12 h-12 text-[#C0C0C0] mx-auto mb-3" />
              <p className="text-base font-bold text-white">No Tracks Found</p>
              <p className="text-xs text-[#C0C0C0] mt-1">Try another genre or search term.</p>
            </div>
          )}
        </div>
      </div>

      {/* ALBUM DETAILS & TRACKLIST MODAL */}
      <GlassModal
        isOpen={Boolean(selectedAlbum)}
        onClose={() => setSelectedAlbum(null)}
        title={selectedAlbum ? selectedAlbum.title : 'Album'}
        fullScreen
      >
        {selectedAlbum && (
          <div className="space-y-6 max-w-6xl mx-auto w-full">
            {/* Album Header Banner */}
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 p-5 sm:p-6 rounded-2xl bg-white/[0.04] border border-white/10 text-center sm:text-left">
              <img
                src={selectedAlbum.coverUrl}
                alt={selectedAlbum.title}
                className="w-32 h-32 sm:w-40 sm:h-40 rounded-2xl object-cover border border-white/20 shadow-xl flex-shrink-0"
              />
              <div className="min-w-0 flex-1 space-y-1.5">
                <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-purple-300 px-2 py-0.5 rounded-full bg-purple-500/15 border border-purple-500/30">
                  {selectedAlbum.genre} • {selectedAlbum.releaseYear}
                </span>
                <h3 className="text-base sm:text-lg font-black text-white">{selectedAlbum.title}</h3>
                <p className="text-xs text-white/60">{selectedAlbum.artist}</p>
                {selectedAlbum.description && (
                  <p className="text-[11px] text-white/40 leading-relaxed">{selectedAlbum.description}</p>
                )}

                {selectedAlbum.songs?.length > 0 && (
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        playTrack(selectedAlbum.songs[0], selectedAlbum.songs);
                        setSelectedAlbum(null);
                      }}
                      className="inline-flex items-center gap-2 px-4 py-1.5 rounded-xl bg-[#A855F7] hover:bg-[#9333ea] text-white text-xs font-bold transition-all shadow-lg active:scale-95"
                    >
                      <Play className="w-3.5 h-3.5 fill-white" />
                      <span>Play Full Album ({selectedAlbum.songs.length} Tracks)</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Tracklist */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-white uppercase tracking-wider font-mono flex items-center gap-1.5">
                <ListMusic className="w-4 h-4 text-[#A855F7]" />
                <span>Tracklist ({selectedAlbum.songs?.length || 0})</span>
              </span>

              <div className="max-h-[55vh] overflow-y-auto space-y-1.5 divide-y divide-white/5 rounded-xl border border-white/10 bg-black/40 p-2">
                {(selectedAlbum.songs || []).map((song, idx) => {
                  const isCurrentSongPlaying = currentTrack?._id === song._id && isPlaying;
                  return (
                    <div
                      key={song._id || idx}
                      onClick={() => playTrack(song, selectedAlbum.songs)}
                      className="flex items-center justify-between gap-3 p-2 rounded-lg hover:bg-white/[0.06] transition-colors cursor-pointer group"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="w-5 text-center text-xs font-mono text-white/40 group-hover:text-purple-300">
                          {idx + 1}
                        </span>
                        <div className="min-w-0">
                          <p className={`text-xs font-bold truncate ${isCurrentSongPlaying ? 'text-[#39FF88]' : 'text-white group-hover:text-purple-200'}`}>
                            {song.title}
                          </p>
                          <p className="text-[10px] text-white/50 truncate">{song.artist}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0">
                        <span className="text-[11px] font-mono text-white/40">{song.duration}</span>
                        <div className="w-6 h-6 rounded-full bg-white/10 group-hover:bg-[#A855F7] flex items-center justify-center transition-colors">
                          <Play className="w-3 h-3 text-white fill-white ml-0.5" />
                        </div>
                      </div>
                    </div>
                  );
                })}

                {(!selectedAlbum.songs || selectedAlbum.songs.length === 0) && (
                  <div className="py-6 text-center text-white/40 text-xs">
                    No tracks in this album yet.
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </GlassModal>
    </div>
  );
};

export default MusicPage;
