import React, { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const ContentCarousel = ({
  title,
  subtitle,
  viewAllLink,
  children,
  className = ''
}) => {
  const scrollRef = useRef(null);

  const scroll = (direction) => {
    if (scrollRef.current) {
      const scrollAmount = direction === 'left' ? -420 : 420;
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  return (
    <section className={`py-6 relative ${className}`}>
      {/* Title & Actions Row */}
      <div className="flex items-end justify-between mb-4 px-2">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            {title}
          </h2>
          {subtitle && (
            <p className="text-xs sm:text-sm text-white/50 mt-0.5">{subtitle}</p>
          )}
        </div>

        <div className="flex items-center gap-2">
          {viewAllLink && (
            <Link
              to={viewAllLink}
              className="text-xs sm:text-sm font-semibold transition-colors hover:underline mr-2"
              style={{ color: 'var(--theme-accent)' }}
            >
              View All &rarr;
            </Link>
          )}

          <button
            onClick={() => scroll('left')}
            className="p-2 rounded-xl liquid-glass text-white/70 hover:text-white hover:bg-white/10 active:scale-95 transition-all"
            aria-label="Scroll left"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={() => scroll('right')}
            className="p-2 rounded-xl liquid-glass text-white/70 hover:text-white hover:bg-white/10 active:scale-95 transition-all"
            aria-label="Scroll right"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Scrollable Container */}
      <div
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto pb-4 pt-1 px-2 no-scrollbar scroll-smooth"
      >
        {children}
      </div>
    </section>
  );
};

export default ContentCarousel;
