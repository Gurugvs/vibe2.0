import React, { useState, useEffect, useRef } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Home, Film, Tv, Music, Gamepad2, ChevronUp } from 'lucide-react';
import { useTheme } from '../../themes/ThemeContext';

const NAV_ITEMS = [
  { path: '/', label: 'Home', icon: Home, accent: '#FFC900' },
  { path: '/movies', label: 'Movies', icon: Film, accent: '#D21319' },
  { path: '/anime', label: 'Anime', icon: Tv, accent: '#D41514' },
  { path: '/music', label: 'Music', icon: Music, accent: '#E10600' },
  { path: '/games', label: 'Games', icon: Gamepad2, accent: '#A31C1B' },
];

const FloatingNavigation = () => {
  const location = useLocation();
  const { currentTheme } = useTheme();
  const [isVisible, setIsVisible] = useState(true);
  const [isHovered, setIsHovered] = useState(false);
  const lastScrollY = useRef(0);
  const hideTimeoutRef = useRef(null);

  // If in admin dashboard, keep it clean or don't render floating dock
  const isAdmin = location.pathname.startsWith('/admin');

  useEffect(() => {
    if (isAdmin) return;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (isHovered) {
        setIsVisible(true);
        return;
      }

      // Hide on scroll down past 150px, reveal on scroll up
      if (currentScrollY > lastScrollY.current && currentScrollY > 150) {
        setIsVisible(false);
      } else {
        setIsVisible(true);
      }

      lastScrollY.current = currentScrollY;

      // Inactivity hide after 5 seconds on desktop unless hovered
      clearTimeout(hideTimeoutRef.current);
      hideTimeoutRef.current = setTimeout(() => {
        if (!isHovered && window.scrollY > 300) {
          setIsVisible(false);
        }
      }, 5000);
    };

    const handleMouseMove = (e) => {
      // Reveal dock when mouse approaches the bottom 80px of screen
      if (window.innerHeight - e.clientY < 90) {
        setIsVisible(true);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('mousemove', handleMouseMove);
      clearTimeout(hideTimeoutRef.current);
    };
  }, [isHovered, isAdmin]);

  if (isAdmin) return null;

  return (
    <>
      {/* Mobile / Hover Trigger Zone at bottom */}
      <div
        className="fixed bottom-0 inset-x-0 h-8 z-30 pointer-events-auto"
        onMouseEnter={() => setIsVisible(true)}
      />

      {/* Floating Glass Dock */}
      <nav
        onMouseEnter={() => { setIsHovered(true); setIsVisible(true); }}
        onMouseLeave={() => setIsHovered(false)}
        className={`
          fixed bottom-6 left-1/2 -translate-x-1/2 z-40
          transition-all duration-500 ease-out
          ${isVisible ? 'translate-y-0 opacity-100 scale-100' : 'translate-y-24 opacity-0 scale-95 pointer-events-none'}
        `}
      >
        <div className="
          relative flex items-center gap-1 sm:gap-2 px-3 py-2 sm:px-4 sm:py-2.5
          liquid-glass-elevated rounded-full
          border border-white/20 shadow-2xl backdrop-blur-2xl
        ">
          {/* Subtle glow reflecting the active section */}
          <div
            className="absolute inset-0 rounded-full opacity-20 pointer-events-none transition-all duration-500"
            style={{
              boxShadow: `0 0 25px 5px var(--theme-accent)`,
              border: `1px solid var(--theme-accent)`
            }}
          />

          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = item.path === '/'
              ? location.pathname === '/'
              : location.pathname.startsWith(item.path);

            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive: linkActive }) => {
                  const active = item.path === '/' ? location.pathname === '/' : location.pathname.startsWith(item.path);
                  return `
                    relative flex items-center gap-2 px-3 sm:px-4 py-2 rounded-full
                    text-xs sm:text-sm font-semibold transition-all duration-300 select-none
                    ${active ? 'text-white shadow-md' : 'text-white/60 hover:text-white hover:bg-white/5'}
                  `;
                }}
              >
                {({ isActive: linkActive }) => {
                  const active = item.path === '/' ? location.pathname === '/' : location.pathname.startsWith(item.path);

                  return (
                    <>
                      {/* Active Pill Background with exact section accent */}
                      {active && (
                        <div
                          className="absolute inset-0 rounded-full transition-all duration-300"
                          style={{
                            backgroundColor: item.accent,
                            boxShadow: `0 0 15px ${item.accent}80`
                          }}
                        />
                      )}

                      {/* Icon */}
                      <Icon
                        className={`w-4 h-4 sm:w-4.5 sm:h-4.5 relative z-10 transition-transform duration-200 ${active ? 'scale-110 text-white' : ''}`}
                        style={active ? { color: item.path === '/' ? '#08090B' : '#FFFFFF' } : {}}
                      />

                      {/* Label */}
                      <span
                        className={`relative z-10 ${active ? 'font-bold' : 'font-medium hidden sm:inline'}`}
                        style={active ? { color: item.path === '/' ? '#08090B' : '#FFFFFF' } : {}}
                      >
                        {item.label}
                      </span>
                    </>
                  );
                }}
              </NavLink>
            );
          })}
        </div>
      </nav>

      {/* Floating reveal button when hidden on mobile */}
      {!isVisible && (
        <button
          onClick={() => setIsVisible(true)}
          className="fixed bottom-3 right-4 z-40 p-2.5 rounded-full liquid-glass-elevated text-white/80 hover:text-white sm:hidden shadow-lg border border-white/20 animate-bounce"
          aria-label="Reveal Navigation"
        >
          <ChevronUp className="w-5 h-5" />
        </button>
      )}
    </>
  );
};

export default FloatingNavigation;
