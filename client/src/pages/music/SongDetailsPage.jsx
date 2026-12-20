import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Play,
  Pause,
  Bookmark,
  ArrowLeft,
  Music,
  Disc,
  Clock,
  Calendar,
  Headphones,
  FileText
} from 'lucide-react';
import API from '../../services/api';
import { useMusicPlayer, getYouTubeMusicId } from '../../context/MusicPlayerContext';
import { useLibrary } from '../../context/LibraryContext';
import SongCard from '../../components/cards/SongCard';
import PageLoader from '../../components/common/PageLoader';
import SafeImage from '../../components/common/SafeImage';

const SongDetailsPage = () => {
  const { id } = useParams();
  const { currentTrack, isPlaying, playTrack, togglePlay } = useMusicPlayer();
  const { isSaved, toggleSave } = useLibrary();

  const [song, setSong] = useState(null);
  const [relatedSongs, setRelatedSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lyricsLoading, setLyricsLoading] = useState(false);

  const fetchLyricsForSong = async (songId) => {
    try {
      setLyricsLoading(true);
      const res = await API.get(`/music/songs/${songId}/lyrics`);
      if (res.data?.success && res.data?.lyrics) {
        setSong((prev) => (prev ? { ...prev, lyrics: res.data.lyrics } : prev));
      }
    } catch {
      // Non-blocking fallback
    } finally {
      setLyricsLoading(false);
    }
  };

  useEffect(() => {
    const fetchSongDetails = async () => {
      try {
        setLoading(true);
        const res = await API.get(`/music/songs/${id}`);
        if (res.data.success && res.data.data) {
          const songData = res.data.data;
          setSong(songData);

          if (!songData.lyrics || !songData.lyrics.trim()) {
            fetchLyricsForSong(songData._id);
          }

          let relList = [];
          try {
            const relParams = new URLSearchParams();
            if (songData.genre) relParams.append('genre', songData.genre);
            relParams.append('limit', '8');
            const relRes = await API.get(`/music/songs?${relParams.toString()}`);
            if (relRes.data.success) {
              relList = (relRes.data.data || []).filter((s) => s._id !== songData._id).slice(0, 6);
              setRelatedSongs(relList);
            }
          } catch {
            setRelatedSongs([]);
          }

          // Auto-play the song in the background when opening the song page
          if (!currentTrack || currentTrack._id !== songData._id) {
            playTrack(songData, [songData, ...relList]);
          }
        }
      } catch (err) {
        console.error('[Song Details Error]', err);
      } finally {
        setLoading(false);
      }
    };

    fetchSongDetails();
  }, [id]);

  if (loading) return <PageLoader />;

  if (!song) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6">
        <h2 className="text-2xl font-bold text-white mb-2">Song Not Found</h2>
        <Link to="/music" className="text-sm font-semibold text-[#A855F7] hover:underline">
          &larr; Back to Music
        </Link>
      </div>
    );
  }

  const isCurrent = currentTrack && currentTrack._id === song._id;
  const isThisPlaying = isCurrent && isPlaying;
  const saved = isSaved('song', song._id);
  const ytVideoId = getYouTubeMusicId(song.audioUrl || '');
  const isLetterboxedYtThumb = /(img\.youtube\.com|i\d*\.ytimg\.com)\/vi\/.*\/(hqdefault|sddefault|default)\.jpg/i.test(song.coverUrl || '');

  const handlePlayToggle = () => {
    if (isCurrent) {
      togglePlay();
    } else {
      playTrack(song, [song, ...relatedSongs]);
    }
  };

  return (
    <div className="min-h-screen pb-32">
      {/* CINEMATIC BACKDROP HERO */}
      <section className="relative w-full min-h-[62vh] flex items-end overflow-hidden">
        <div className="absolute inset-0 pointer-events-none select-none overflow-hidden bg-black">
          <img
            src={song.coverUrl}
            alt={song.title}
            className="w-full h-full object-cover blur-2xl scale-110 opacity-45"
          />
          {ytVideoId && isThisPlaying && (
            <iframe
              key={ytVideoId}
              src={`https://www.youtube.com/embed/${ytVideoId}?autoplay=1&mute=1&loop=1&playlist=${ytVideoId}&controls=0&showinfo=0&rel=0&modestbranding=1&iv_load_policy=3&playsinline=1${typeof window !== 'undefined' ? `&origin=${encodeURIComponent(window.location.origin)}` : ''}`}
              title={`${song.title} background stream`}
              allow="autoplay; encrypted-media"
              referrerPolicy="strict-origin-when-cross-origin"
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[100vw] h-[56.25vw] min-h-full min-w-[177.77vh] opacity-55"
              tabIndex="-1"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-[#080808]/70 to-black/40" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#080808] via-[#080808]/60 to-transparent" />
        </div>

        {/* Back Link */}
        <Link
          to="/music"
          className="absolute top-20 sm:top-24 left-4 sm:left-6 z-30 flex items-center gap-1.5 px-4 py-2 rounded-xl liquid-glass text-xs font-semibold text-white/90 hover:text-white border border-white/15 transition-all active:scale-95"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Music</span>
        </Link>

        {/* Hero Info */}
        <div className="relative w-full px-4 sm:px-8 lg:px-12 xl:px-16 pt-32 pb-10 z-10">
          <div className="flex flex-col md:flex-row gap-8 items-start md:items-end">
            <div className="w-48 sm:w-60 aspect-square flex-shrink-0 rounded-2xl overflow-hidden liquid-glass-elevated border border-white/20 shadow-2xl bg-black/60">
              <SafeImage
                src={song.coverUrl}
                alt={song.title}
                type="music"
                className="w-full h-full"
                imgClassName={isLetterboxedYtThumb ? 'scale-[1.42]' : ''}
              />
            </div>

            <div className="flex-1 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#A855F7]/20 text-[#C084FC] border border-[#A855F7]/30">
                  {song.genre || 'Music'}
                </span>
                {song.album && song.album !== 'Single' && (
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-white/80 border border-white/10">
                    {song.album}
                  </span>
                )}
              </div>

              <div>
                <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight leading-tight">
                  {song.title}
                </h1>
                <p className="text-base sm:text-lg text-[#C084FC] font-semibold mt-1">
                  {song.artist}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-[#CDCBCA]">
                <span className="flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-white/60" />
                  <span>{song.releaseYear || 2025}</span>
                </span>
                <span>•</span>
                <span className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-white/60" />
                  <span>{song.duration || '3:30'}</span>
                </span>
                <span>•</span>
                <span className="flex items-center gap-1.5">
                  <Headphones className="w-4 h-4 text-white/60" />
                  <span>{(song.plays || 0).toLocaleString()} plays</span>
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handlePlayToggle}
                  className="px-7 py-3.5 rounded-xl bg-[#A855F7] hover:bg-[#9333ea] text-white font-bold text-sm flex items-center gap-2 transition-all hover:scale-105 active:scale-95 shadow-[0_0_25px_rgba(168,85,247,0.4)] cursor-pointer"
                >
                  {isThisPlaying ? (
                    <>
                      <Pause className="w-4 h-4 fill-white" />
                      <span>Pause Track</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 fill-white" />
                      <span>Play Track</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => toggleSave('song', song)}
                  className={`px-5 py-3.5 rounded-xl font-bold text-sm flex items-center gap-2 border transition-all cursor-pointer ${
                    saved
                      ? 'border-[#A855F7] bg-[#A855F7]/20 text-white'
                      : 'liquid-glass border-white/15 text-white/80 hover:text-white'
                  }`}
                >
                  <Bookmark className={`w-4 h-4 ${saved ? 'fill-[#A855F7] text-[#A855F7]' : ''}`} />
                  <span>{saved ? 'Saved to Library' : 'Save Track'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* DETAILS & LYRICS */}
      <section className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 mt-10 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Track Metadata Card */}
        <div className="liquid-glass rounded-2xl p-6 border border-white/10 space-y-4 h-fit">
          <h2 className="text-lg font-black text-white flex items-center gap-2">
            <Music className="w-5 h-5 text-[#A855F7]" />
            <span>Track Details</span>
          </h2>
          <div className="space-y-3 text-xs sm:text-sm">
            <div className="flex items-center justify-between py-2 border-b border-white/10">
              <span className="text-white/50">Artist</span>
              <span className="font-semibold text-white text-right">{song.artist}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-white/10">
              <span className="text-white/50 flex items-center gap-1.5">
                <Disc className="w-3.5 h-3.5 text-[#A855F7]" />
                <span>Album</span>
              </span>
              <span className="font-semibold text-white text-right">{song.album || 'Single'}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-white/10">
              <span className="text-white/50">Genre</span>
              <span className="font-semibold text-white">{song.genre || 'Music'}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-white/10">
              <span className="text-white/50">Duration</span>
              <span className="font-mono font-semibold text-white">{song.duration || '3:30'}</span>
            </div>
            <div className="flex items-center justify-between py-2 border-b border-white/10">
              <span className="text-white/50">Release Year</span>
              <span className="font-mono font-semibold text-white">{song.releaseYear || 2025}</span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-white/50">Total Plays</span>
              <span className="font-mono font-semibold text-[#C084FC]">{(song.plays || 0).toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Lyrics Panel */}
        <div className="lg:col-span-2 liquid-glass rounded-2xl p-6 sm:p-8 border border-white/10 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-[#A855F7]" />
              <span>Lyrics</span>
            </h2>
            <span className="text-[11px] font-mono text-white/40 uppercase">
              {song.title}
            </span>
          </div>

          {lyricsLoading ? (
            <div className="py-12 text-center space-y-3">
              <div className="w-7 h-7 border-2 border-[#A855F7]/30 border-t-[#A855F7] rounded-full animate-spin mx-auto" />
              <p className="text-sm font-semibold text-white/70">Auto-fetching lyrics...</p>
            </div>
          ) : song.lyrics && song.lyrics.trim() ? (
            <div className="text-sm sm:text-base text-white/85 leading-relaxed whitespace-pre-line font-sans max-h-[60vh] overflow-y-auto pr-2">
              {song.lyrics}
            </div>
          ) : (
            <div className="py-12 text-center space-y-2.5">
              <FileText className="w-8 h-8 text-white/20 mx-auto" />
              <p className="text-sm font-semibold text-white/60">No lyrics available for this track yet.</p>
              <button
                type="button"
                onClick={() => fetchLyricsForSong(song._id)}
                className="px-3.5 py-1.5 rounded-xl bg-[#A855F7]/20 hover:bg-[#A855F7]/30 text-[#C084FC] border border-[#A855F7]/30 text-xs font-bold transition-all cursor-pointer"
              >
                Retry Auto-Fetch Lyrics
              </button>
            </div>
          )}
        </div>
      </section>

      {/* RELATED TRACKS */}
      {relatedSongs.length > 0 && (
        <section className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 mt-14">
          <h3 className="text-xl sm:text-2xl font-bold text-white mb-6">
            More in {song.genre || 'Music'}
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {relatedSongs.map((rel) => (
              <SongCard key={rel._id} song={rel} playlistContext={relatedSongs} className="w-full" />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default SongDetailsPage;
