import React from 'react';

const POSTER_ROW_1 = [
  'https://img.youtube.com/vi/EXeTwQWrcwY/maxresdefault.jpg',
  'https://shared.akamai.steamstatic.com/store_item_assets/steam/apps/1551360/library_600x900_2x.jpg',
  'https://img.youtube.com/vi/73_1biulkYk/maxresdefault.jpg',
  'https://img.youtube.com/vi/cqGjhVJWtEg/maxresdefault.jpg',
  'https://img.youtube.com/vi/zAGVQLHvwOY/maxresdefault.jpg',
  'https://img.youtube.com/vi/GokKUqLcvD8/maxresdefault.jpg',
  'https://img.youtube.com/vi/Xithigfg7dA/maxresdefault.jpg',
  'https://img.youtube.com/vi/neY2xVmOfUM/maxresdefault.jpg'
];

const POSTER_ROW_2 = [
  'https://img.youtube.com/vi/20bpjtCbCz0/maxresdefault.jpg',
  'https://images.unsplash.com/photo-1635805737707-575885ab0820?auto=format&fit=crop&w=700&q=80',
  'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=700&q=80',
  'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=700&q=80',
  'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=700&q=80',
  'https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=700&q=80',
  'https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=700&q=80',
  'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=700&q=80'
];

const POSTER_ROWS = [
  { items: POSTER_ROW_1, anim: 'animate-marquee-left' },
  { items: POSTER_ROW_2, anim: 'animate-marquee-right' },
  { items: [...POSTER_ROW_1].reverse(), anim: 'animate-marquee-left' },
  { items: [...POSTER_ROW_2].reverse(), anim: 'animate-marquee-right' },
  { items: POSTER_ROW_1, anim: 'animate-marquee-left' },
  { items: POSTER_ROW_2, anim: 'animate-marquee-right' }
];

/**
 * Full-screen animated entertainment poster wall and ambient glow backdrop for auth pages.
 */
const AuthBackdrop = () => {
  return (
    <div className="fixed inset-0 pointer-events-none select-none overflow-hidden z-0">
      {/* Full-Screen Angled Scrolling Poster Wall */}
      <div className="absolute inset-[-25%] flex flex-col justify-center gap-5 -rotate-6 opacity-50">
        {POSTER_ROWS.map((row, rowIdx) => (
          <div key={`row-${rowIdx}`} className={`flex gap-5 w-max ${row.anim}`}>
            {[...row.items, ...row.items].map((src, idx) => (
              <div
                key={`r${rowIdx}-${idx}`}
                className="w-72 sm:w-80 md:w-96 h-44 sm:h-52 md:h-56 rounded-2xl overflow-hidden border border-white/10 bg-[#11141C] shadow-2xl flex-shrink-0"
              >
                <img
                  src={src}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  onError={(e) => { e.currentTarget.style.display = 'none'; }}
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Animated Ambient Liquid Glow Blobs */}
      <div className="absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full bg-[#FFC900]/15 blur-[120px] animate-liquid-blob-1" />
      <div className="absolute -bottom-24 -right-24 w-[460px] h-[460px] rounded-full bg-[#22D3EE]/15 blur-[120px] animate-liquid-blob-2" />
      <div className="absolute top-1/3 left-1/4 w-[320px] h-[320px] rounded-full bg-[#EF4444]/10 blur-[110px] animate-liquid-blob-3" />

      {/* Subtle Dot Grid & Soft Radial Vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.05)_1px,transparent_1px)] [background-size:28px_28px] opacity-35" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(6,8,13,0.35)_0%,rgba(6,8,13,0.65)_65%,rgba(6,8,13,0.85)_100%)]" />
    </div>
  );
};

export default AuthBackdrop;
