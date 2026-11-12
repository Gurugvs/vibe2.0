import React, { useState, useEffect } from 'react';
import { Music, Play, Pause, Disc, Mic2, Radio, Sparkles, Search } from 'lucide-react';
import API from '../../services/api';
import { useMusicPlayer } from '../../context/MusicPlayerContext';
import { useLibrary } from '../../context/LibraryContext';
import SongCard from '../../components/cards/SongCard';
import CategoryFilter from '../../components/common/CategoryFilter';
import ContentCarousel from '../../components/common/ContentCarousel';
import { CardSkeleton } from '../../components/common/LoadingSkeleton';
import SafeImage from '../../components/common/SafeImage';

const MUSIC_GENRES = [
  'Tamil', 'English', 'Hindi', 'Hip-Hop', 'Pop',
  'Rock', 'Classical', 'Electronic', 'Jazz', 'Indie', 'Lo-fi'
];

const MusicPage = () => {
  const { currentTrack, isPlaying, playTrack, togglePlay } = useMusicPlayer();
  const { playlists } = useLibrary();

  const [songs, setSongs] = useState([]);
  const [trendingSongs, setTrendingSongs] = useState([]);
  const [artists, setArtists] = useState([]);
  const [albums, setAlbums] = useState([]);
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSongs();
  }, [selectedGenre]);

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

  const fetchSongs = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (selectedGenre !== 'All') params.append('genre', selectedGenre);
      if (search) params.append('search', search);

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
  const isTopSongPlaying = currentTrack && topSong && currentTrack._id === topSong._id && isPlaying;

  return (
    <div className="min-h-screen pb-36 w-full">
      {/* MUSIC HERO SECTION (Charcoal Grey & Signal Red #E10600) */}
      {topSong && (
        <section className="relative w-full h-[54vh] sm:h-[62vh] min-h-[440px] max-h-[640px] overflow-hidden flex items-center bg-[#2A2A2A]">
          {/* Ambient Glowing Fallback */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#2A2A2A] via-[#1c1212] to-[#2A2A2A] overflow-hidden">
            <div className="absolute w-[600px] h-[600px] rounded-full blur-3xl opacity-30 bg-[#E10600] -top-32 -left-20" />
            <div className="absolute w-[500px] h-[500px] rounded-full blur-3xl opacity-20 bg-[#E10600] -bottom-32 right-10" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(225,6,0,0.08)_1px,transparent_1px)] bg-[size:24px_24px] opacity-60" />
          </div>

          {topSong.coverUrl && (
            <img
              src={topSong.coverUrl}
              alt={topSong.title}
              onError={(e) => { e.currentTarget.style.display = 'none'; }}
              className="absolute inset-0 w-full h-full object-cover object-center blur-md opacity-25 scale-105"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#2A2A2A] via-[#2A2A2A]/80 to-transparent" />

          <div className="relative w-full px-4 sm:px-8 lg:px-12 xl:px-16 flex flex-col justify-center pt-6 pb-4 z-10">
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
              <div className="w-36 sm:w-48 aspect-square rounded-2xl overflow-hidden liquid-glass-elevated border border-white/20 shadow-2xl flex-shrink-0">
                <SafeImage
                  src={topSong.coverUrl}
                  alt={topSong.title}
                  type="music"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="space-y-3 max-w-xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full liquid-glass border border-[#E10600]/40 text-[#E10600] text-xs font-bold tracking-wider uppercase shadow-glow-signal">
                  <Radio className="w-3.5 h-3.5" />
                  <span>SPOTLIGHT STREAM</span>
                </div>

                <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight drop-shadow-md">
                  {topSong.title}
                </h1>

                <p className="text-base sm:text-lg font-bold text-[#C0C0C0]">
                  {topSong.artist} • <span className="font-normal text-white/50">{topSong.album}</span>
                </p>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    onClick={() => {
                      if (currentTrack?._id === topSong._id) {
                        togglePlay();
                      } else {
                        playTrack(topSong, songs);
                      }
                    }}
                    className="px-6 py-3 rounded-2xl bg-[#E10600] hover:bg-[#f5140e] text-white font-extrabold text-sm sm:text-base flex items-center gap-2 shadow-glow-signal transition-all active:scale-95"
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
              className="w-full pl-9 pr-3 py-1.5 rounded-xl liquid-glass text-xs text-white placeholder-white/40 focus:outline-none focus:ring-1 focus:ring-[#E10600]"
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

        {/* POPULAR ARTISTS */}
        {artists.length > 0 && selectedGenre === 'All' && !search && (
          <div className="pt-4">
            <h3 className="text-xl sm:text-2xl font-bold text-white mb-4">
              Featured Artists
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4">
              {artists.map((artist) => (
                <div
                  key={artist._id}
                  className="liquid-glass rounded-2xl p-4 text-center hover:-translate-y-1 transition-all group cursor-pointer"
                >
                  <img
                    src={artist.avatarUrl}
                    alt={artist.name}
                    className="w-24 h-24 rounded-full mx-auto object-cover mb-3 shadow-lg group-hover:scale-105 transition-transform"
                  />
                  <h4 className="text-sm font-bold text-white truncate">{artist.name}</h4>
                  <p className="text-[11px] text-[#C0C0C0] truncate mt-0.5">{artist.genres?.join(', ')}</p>
                </div>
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
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {Array(6).fill(0).map((_, i) => <CardSkeleton key={i} />)}
            </div>
          ) : songs.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {songs.map((song) => (
                <SongCard key={song._id} song={song} playlistContext={songs} className="w-full" />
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
    </div>
  );
};

export default MusicPage;
