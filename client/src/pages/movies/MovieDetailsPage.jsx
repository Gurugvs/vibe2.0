import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Play, Bookmark, Star, Clock, Calendar, Users, Award, ArrowLeft, Download, Film } from 'lucide-react';
import API from '../../services/api';
import { useLibrary } from '../../context/LibraryContext';
import MovieCard from '../../components/cards/MovieCard';
import MediaPlayer from '../../components/players/MediaPlayer';
import PageLoader from '../../components/common/PageLoader';
import SafeImage from '../../components/common/SafeImage';

const MovieDetailsPage = () => {
  const { id } = useParams();
  const { isSaved, toggleSave } = useLibrary();

  const [movie, setMovie] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeMedia, setActiveMedia] = useState(null);

  useEffect(() => {
    const fetchMovie = async () => {
      try {
        setLoading(true);
        const res = await API.get(`/movies/${id}`);
        if (res.data.success) {
          setMovie(res.data.data);
          setSimilar(res.data.similar || []);
        }
      } catch (err) {
        console.error('[Movie Details Error]', err);
      } finally {
        setLoading(false);
      }
    };
    fetchMovie();
    window.scrollTo(0, 0);
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 min-h-[75vh] flex items-center justify-center">
        <PageLoader text="FETCHING MOVIE DETAILS..." />
      </div>
    );
  }

  if (!movie) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6">
        <h2 className="text-2xl font-bold text-white mb-2">Movie Not Found</h2>
        <Link to="/movies" className="text-sm font-semibold text-[#6366F1] hover:underline">
          &larr; Back to Movies
        </Link>
      </div>
    );
  }

  const saved = isSaved('movie', movie._id);

  return (
    <div className="min-h-screen pb-32">
      {/* CINEMATIC BACKDROP HERO */}
      <section className="relative w-full min-h-[75vh] flex items-end">
        {/* Full-width backdrop */}
        <div className="absolute inset-0">
          <img
            src={movie.backdropUrl}
            alt={movie.title}
            className="w-full h-full object-cover object-top"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0C0E1A] via-[#0C0E1A]/70 to-black/30" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0C0E1A] via-[#0C0E1A]/60 to-transparent" />
        </div>

        {/* Back Link */}
        <Link
          to="/movies"
          className="absolute top-6 left-6 z-20 flex items-center gap-1.5 px-4 py-2 rounded-xl liquid-glass text-xs font-semibold text-white/80 hover:text-white"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>All Movies</span>
        </Link>

        {/* Content Container */}
        <div className="relative w-full px-4 sm:px-8 lg:px-12 xl:px-16 py-12 z-10">
          <div className="flex flex-col md:flex-row gap-8 items-start">
            {/* Poster Card */}
            <div className="w-48 sm:w-60 flex-shrink-0 rounded-2xl overflow-hidden liquid-glass-elevated border border-white/20 shadow-2xl">
              <SafeImage
                src={movie.posterUrl}
                alt={movie.title}
                type="movie"
                className="w-full aspect-[2/3] object-cover"
              />
            </div>

            {/* Info Column */}
            <div className="flex-1 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                {movie.genres?.map((g) => (
                  <span
                    key={g}
                    className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-white/10 text-[#AFAEA2] border border-white/10"
                  >
                    {g}
                  </span>
                ))}
              </div>

              <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
                {movie.title}
              </h1>

              {/* Meta stats */}
              <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-[#AFAEA2]">
                <div className="flex items-center gap-1 text-amber-400 font-bold">
                  <Star className="w-4 h-4 fill-amber-400" />
                  <span>{movie.rating}</span>
                  <span className="text-white/40 font-normal">({movie.ratingSource || 'IMDb'})</span>
                </div>
                <span>•</span>
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  <span>{movie.duration}</span>
                </div>
                <span>•</span>
                <div className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  <span>{movie.releaseYear}</span>
                </div>
              </div>

              {/* Description */}
              <p className="text-sm sm:text-base text-[#AFAEA2] leading-relaxed max-w-3xl">
                {movie.description}
              </p>

              {/* Cast & Director */}
              <div className="pt-2 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#AFAEA2] max-w-2xl">
                <div>
                  <span className="font-bold text-white block mb-0.5">DIRECTOR</span>
                  <span>{movie.director || 'N/A'}</span>
                </div>
                <div>
                  <span className="font-bold text-white block mb-0.5">STARRING</span>
                  <span>{movie.cast?.join(', ') || 'N/A'}</span>
                </div>
              </div>

              {/* CTA Actions */}
              <div className="flex flex-wrap items-center gap-4 pt-4">
                {Boolean((movie.videoUrl && movie.videoUrl.trim()) || (movie.downloadUrl && movie.downloadUrl.trim())) && (
                  <button
                    onClick={() => setActiveMedia({
                      title: movie.title,
                      subtitle: `${movie.releaseYear} • ${movie.duration}`,
                      videoUrl: movie.videoUrl || movie.downloadUrl,
                      downloadUrl: movie.downloadUrl || ''
                    })}
                    className="px-7 py-3.5 rounded-2xl bg-[#6366F1] hover:bg-[#7577F5] text-white font-extrabold text-sm sm:text-base flex items-center gap-2.5 shadow-xl transition-all active:scale-95 cursor-pointer"
                  >
                    <Play className="w-5 h-5 fill-white" />
                    <span>Watch Now</span>
                  </button>
                )}

                {movie.trailerUrl && (
                  <button
                    onClick={() => setActiveMedia({
                      title: `${movie.title} — Official Trailer`,
                      subtitle: `${movie.releaseYear} • Official Trailer`,
                      videoUrl: movie.trailerUrl,
                      downloadUrl: ''
                    })}
                    className="px-6 py-3.5 rounded-2xl liquid-glass font-bold text-sm sm:text-base flex items-center gap-2 border border-amber-400/40 text-amber-400 hover:bg-amber-400/10 transition-all active:scale-95"
                  >
                    <Film className="w-4 h-4" />
                    <span>Watch Trailer</span>
                  </button>
                )}

                {(movie.downloadUrl || movie.videoUrl) && (
                  <a
                    href={movie.downloadUrl || movie.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    download
                    className="px-6 py-3.5 rounded-2xl bg-[#39FF88]/15 hover:bg-[#39FF88]/25 text-[#39FF88] font-extrabold text-sm sm:text-base flex items-center gap-2.5 border border-[#39FF88]/40 shadow-[0_0_20px_rgba(57,255,136,0.15)] transition-all active:scale-95"
                    title="Download Movie"
                  >
                    <Download className="w-4 h-4 text-[#39FF88]" />
                    <span>Download Video</span>
                  </a>
                )}

                <button
                  onClick={() => toggleSave('movie', movie)}
                  className={`px-5 py-3.5 rounded-2xl liquid-glass font-bold text-sm sm:text-base flex items-center gap-2 border transition-all active:scale-95 ${
                    saved
                      ? 'border-[#6366F1] text-[#6366F1] bg-[#6366F1]/10'
                      : 'border-white/20 text-white hover:bg-white/10'
                  }`}
                >
                  <Bookmark className={`w-4 h-4 ${saved ? 'fill-current' : ''}`} />
                  <span>{saved ? 'In Watchlist' : 'Add to Watchlist'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SIMILAR MOVIES SECTION */}
      {similar.length > 0 && (
        <section className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 mt-12">
          <h3 className="text-xl sm:text-2xl font-bold text-white mb-6">
            Similar Movies
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
            {similar.map((m) => (
              <MovieCard key={m._id} movie={m} className="w-full" />
            ))}
          </div>
        </section>
      )}

      {/* Player Modal */}
      <MediaPlayer
        isOpen={!!activeMedia}
        onClose={() => setActiveMedia(null)}
        title={activeMedia?.title}
        subtitle={activeMedia?.subtitle}
        videoUrl={activeMedia?.videoUrl}
        downloadUrl={activeMedia?.downloadUrl}
        itemType="movie"
        itemId={movie._id}
      />
    </div>
  );
};

export default MovieDetailsPage;
