import React, { useState, useRef, useEffect } from 'react';
import { Film, Sparkles, Music2, Gamepad2, Tv, Image as ImageIcon } from 'lucide-react';

const PALETTES = {
  movie: {
    bg: 'from-[#0d102b] via-[#1B1E4A] to-[#2b0f16]',
    accent: '#6366F1',
    icon: Film,
    label: 'CINEMA'
  },
  anime: {
    bg: 'from-[#080808] via-[#1c0808] to-[#2d0505]',
    accent: '#F43F5E',
    icon: Sparkles,
    label: 'ANIME'
  },
  music: {
    bg: 'from-[#1a1a1a] via-[#2A2A2A] to-[#3a0d0d]',
    accent: '#A855F7',
    icon: Music2,
    label: 'AUDIO'
  },
  game: {
    bg: 'from-[#06110C] via-[#171717] to-[#2a0e0e]',
    accent: '#22D3EE',
    icon: Gamepad2,
    label: 'GAME'
  },
  banner: {
    bg: 'from-[#08090B] via-[#1c1602] to-[#2b2005]',
    accent: '#FFC900',
    icon: Tv,
    label: 'FEATURED'
  },
  default: {
    bg: 'from-[#121318] via-[#1e2029] to-[#0d0e12]',
    accent: '#FFC900',
    icon: ImageIcon,
    label: 'VIBE'
  }
};

const SafeImage = ({
  src,
  alt = 'Media asset',
  className = '',
  imgClassName = '',
  type = 'default',
  aspectRatio = 'auto',
  loading = 'lazy',
  fit
}) => {
  const [hasError, setHasError] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const imgRef = useRef(null);

  useEffect(() => {
    setHasError(false);
    setIsLoaded(false);
    if (imgRef.current && imgRef.current.complete && imgRef.current.naturalWidth > 0) {
      setIsLoaded(true);
    }
  }, [src]);

  const config = PALETTES[type] || PALETTES.default;
  const FallbackIcon = config.icon;

  const isContain = fit === 'contain' || className.includes('object-contain');
  const fitClass = isContain ? 'object-contain' : (fit === 'fill' ? 'object-fill' : 'object-cover');

  if (hasError || !src) {
    return (
      <div
        className={`relative w-full h-full flex flex-col items-center justify-center p-4 text-center bg-gradient-to-br ${config.bg} border border-white/10 select-none overflow-hidden ${className}`}
        style={{ aspectRatio }}
      >
        {/* Ambient background glow & grid effect */}
        <div
          className="absolute w-28 h-28 rounded-full blur-2xl opacity-40 -top-8 -left-8"
          style={{ backgroundColor: config.accent }}
        />
        <div
          className="absolute w-28 h-28 rounded-full blur-2xl opacity-30 -bottom-8 -right-8"
          style={{ backgroundColor: config.accent }}
        />
        
        {/* Subtle geometric pattern overlay */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.06)_1px,transparent_1px)] bg-[size:16px_16px] opacity-40 pointer-events-none" />

        {/* Center Artwork Icon */}
        <div
          className="relative z-10 w-12 h-12 rounded-2xl liquid-glass flex items-center justify-center mb-2.5 shadow-xl border border-white/15"
          style={{ color: config.accent }}
        >
          <FallbackIcon className="w-6 h-6 stroke-[1.75]" />
        </div>

        {/* Title / Label */}
        <span className="relative z-10 text-[10px] font-extrabold tracking-widest uppercase text-white/50 px-2 py-0.5 rounded-full bg-white/5 border border-white/10 mb-1">
          {config.label}
        </span>
        <p className="relative z-10 text-xs font-bold text-white/90 line-clamp-2 max-w-[90%] leading-snug">
          {alt}
        </p>
      </div>
    );
  }

  return (
    <div className={`relative w-full h-full overflow-hidden ${className}`}>
      {/* Background placeholder while image is downloading */}
      {!isLoaded && (
        <div className={`absolute inset-0 bg-gradient-to-br ${config.bg} animate-pulse pointer-events-none`} />
      )}
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        loading={loading}
        onLoad={() => setIsLoaded(true)}
        onError={() => setHasError(true)}
        className={`w-full h-full ${fitClass} ${imgClassName} transition-opacity duration-300`}
      />
    </div>
  );
};

export default SafeImage;
