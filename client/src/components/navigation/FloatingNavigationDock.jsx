import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

/**
 * FloatingNavigationDock
 *
 * Production-ready floating iridescent navigation dock recreated to exact visual reference:
 * - Solid almost-black horizontal capsule container (#0B0E13).
 * - Symmetrical left Home outline icon and right Profile outline icon.
 * - Central elevated, floating 3D pearl-like iridescent glass sphere overlapping the upper edge.
 * - Deep navy plus (+) symbol in the exact center of the orb.
 * - Responsive scaling, accessible button semantics, keyboard focus, and smooth physics.
 */
export const FloatingNavigationDock = ({
  onHome,
  onCreate,
  onProfile,
  activeAction = 'home', // 'home' | 'create' | 'profile' | null
  className = '',
  style = {}
}) => {
  const navigate = useNavigate();
  const [currentActive, setCurrentActive] = useState(activeAction);
  const [isHoveredOrb, setIsHoveredOrb] = useState(false);
  const [isPressedOrb, setIsPressedOrb] = useState(false);

  useEffect(() => {
    setCurrentActive(activeAction);
  }, [activeAction]);

  const handleHomeClick = () => {
    setCurrentActive('home');
    if (onHome) onHome();
    else navigate('/');
  };

  const handleCreateClick = () => {
    setCurrentActive('create');
    if (onCreate) onCreate();
  };

  const handleProfileClick = () => {
    setCurrentActive('profile');
    if (onProfile) onProfile();
    else navigate('/profile');
  };

  return (
    <nav
      aria-label="Primary Navigation"
      className={`relative w-full flex justify-center items-center pointer-events-auto select-none ${className}`}
      style={style}
    >
      {/* 
        Outer Capsule Wrapper
        Exact reference dimensions: Width: min(93%, 840px), Height: clamp(140px, 23vw, 207px)
      */}
      <div
        className="relative w-[93%] max-w-[840px] h-[clamp(130px,21vw,207px)] rounded-[999px] bg-[#0B0E13] shadow-[0_35px_80px_rgba(0,0,0,0.85),0_12px_32px_rgba(0,0,0,0.6)] flex items-center justify-between px-6 sm:px-12 md:px-16"
        style={{
          background: 'linear-gradient(180deg, #0D1016 0%, #080B10 100%)'
        }}
      >
        {/* Subtle Inner Rim Sheen */}
        <div
          className="absolute inset-0 rounded-[999px] pointer-events-none"
          style={{
            boxShadow: 'inset 0 1px 1px rgba(255, 255, 255, 0.08), inset 0 -1px 1px rgba(0, 0, 0, 0.6)'
          }}
        />

        {/* =========================================================================
            1. LEFT NAVIGATION ACTION — HOME
            Positioned ~17-18% from left edge, vertically centered
           ========================================================================= */}
        <div className="w-1/3 flex justify-start items-center pl-[6%] sm:pl-[8%] md:pl-[10%]">
          <button
            type="button"
            onClick={handleHomeClick}
            aria-label="Go to Home"
            className="group relative p-3 sm:p-4 rounded-full flex items-center justify-center transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-white/40 active:scale-95 cursor-pointer"
          >
            <svg
              viewBox="0 0 76 76"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className={`
                w-[clamp(44px,7vw,76px)] h-[clamp(44px,7vw,76px)] transition-all duration-200
                stroke-[#F7F8FA] group-hover:stroke-white group-hover:scale-105
                ${currentActive === 'home' ? 'opacity-100 drop-shadow-[0_0_12px_rgba(255,255,255,0.4)]' : 'opacity-85 group-hover:opacity-100'}
              `}
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {/* Minimalist house outline from reference */}
              <path d="M12 30.5L38 9.5L64 30.5V64.5C64 65.6 63.1 66.5 62 66.5H14C12.9 66.5 12 65.6 12 64.5V30.5Z" />
              <path d="M29 66.5V39.5H47V66.5" />
            </svg>
          </button>
        </div>

        {/* =========================================================================
            2. RIGHT NAVIGATION ACTION — PROFILE
            Positioned ~82-84% from left edge, vertically centered
           ========================================================================= */}
        <div className="w-1/3 flex justify-end items-center pr-[6%] sm:pr-[8%] md:pr-[10%]">
          <button
            type="button"
            onClick={handleProfileClick}
            aria-label="Open Profile"
            className="group relative p-3 sm:p-4 rounded-full flex items-center justify-center transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-white/40 active:scale-95 cursor-pointer"
          >
            <svg
              viewBox="0 0 76 76"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className={`
                w-[clamp(42px,6.8vw,74px)] h-[clamp(42px,6.8vw,74px)] transition-all duration-200
                stroke-[#F7F8FA] group-hover:stroke-white group-hover:scale-105
                ${currentActive === 'profile' ? 'opacity-100 drop-shadow-[0_0_12px_rgba(255,255,255,0.4)]' : 'opacity-85 group-hover:opacity-100'}
              `}
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {/* Minimalist person outline: Head circle + smooth rounded shoulders */}
              <circle cx="38" cy="22" r="14" />
              <path d="M14 65.5C14 51.5 24.5 42.5 38 42.5C51.5 42.5 62 51.5 62 65.5" />
            </svg>
          </button>
        </div>

        {/* =========================================================================
            3. CENTER NAVIGATION ACTION — CREATE (+)
            Large circular, floating, iridescent glass sphere overlapping the upper edge
            Reference proportions:
            - Diameter: ~182px (clamp(115px, 20vw, 182px))
            - Overlaps top edge: ~55-60px above capsule
            - Centered horizontally: 50%
           ========================================================================= */}
        <div
          className="absolute left-1/2 -translate-x-1/2 top-[-clamp(36px,6vw,60px)] z-30 flex items-center justify-center pointer-events-auto"
        >
          {/* Ambient Diffused Glow Behind Sphere */}
          <div
            className={`
              absolute rounded-full pointer-events-none transition-all duration-500
              w-[clamp(140px,25vw,230px)] h-[clamp(140px,25vw,230px)]
              ${isHoveredOrb ? 'opacity-70 scale-105' : 'opacity-45 scale-100'}
            `}
            style={{
              background: 'radial-gradient(circle, rgba(201, 239, 255, 0.45) 0%, rgba(215, 200, 246, 0.3) 38%, rgba(234, 199, 237, 0.15) 60%, transparent 75%)',
              filter: 'blur(36px)'
            }}
          />

          {/* Floating Orb Container (Vertical Floating Animation) */}
          <button
            type="button"
            onClick={handleCreateClick}
            onMouseEnter={() => setIsHoveredOrb(true)}
            onMouseLeave={() => {
              setIsHoveredOrb(false);
              setIsPressedOrb(false);
            }}
            onMouseDown={() => setIsPressedOrb(true)}
            onMouseUp={() => setIsPressedOrb(false)}
            aria-label="Create new"
            className="group relative rounded-full flex items-center justify-center cursor-pointer outline-none focus-visible:ring-4 focus-visible:ring-purple-300/50"
            style={{
              width: 'clamp(115px, 20vw, 182px)',
              height: 'clamp(115px, 20vw, 182px)',
              animation: 'vibe-orb-float 5s ease-in-out infinite',
              transform: isPressedOrb ? 'scale(0.96)' : isHoveredOrb ? 'scale(1.04)' : 'scale(1)',
              transition: 'transform 0.22s cubic-bezier(0.16, 1, 0.3, 1)'
            }}
          >
            {/* 3D Pearl / Iridescent Base Sphere Material */}
            <div
              className="absolute inset-0 rounded-full overflow-hidden"
              style={{
                background: 'radial-gradient(circle at 36% 26%, #FFFFFF 0%, #F8F9FE 16%, #E6EDFB 30%, #D8C8F6 50%, #E9C6EB 68%, #C7EDF8 86%, #BCEBF4 100%)',
                boxShadow: `
                  inset -12px -16px 30px rgba(189, 236, 245, 0.7),
                  inset 12px 16px 28px rgba(255, 255, 255, 0.95),
                  inset -6px -8px 20px rgba(200, 182, 242, 0.65),
                  inset 0 -3px 12px rgba(234, 199, 237, 0.55),
                  0 24px 50px -12px rgba(0, 0, 0, 0.8),
                  0 10px 24px -6px rgba(201, 239, 255, 0.4)
                `
              }}
            >
              {/* Dynamic Iridescent Liquid Shimmer Layer */}
              <div
                className="absolute inset-[-20%] rounded-full opacity-60 mix-blend-overlay pointer-events-none"
                style={{
                  background: `
                    radial-gradient(ellipse at 65% 75%, rgba(234, 199, 237, 0.8) 0%, transparent 55%),
                    radial-gradient(ellipse at 25% 65%, rgba(189, 236, 245, 0.85) 0%, transparent 50%),
                    radial-gradient(circle at 75% 30%, rgba(215, 200, 246, 0.7) 0%, transparent 45%)
                  `,
                  animation: 'vibe-iridescent-spin 12s linear infinite'
                }}
              />

              {/* Glossy Top Glare & Specular Reflection */}
              <div
                className="absolute inset-0 rounded-full pointer-events-none"
                style={{
                  background: 'radial-gradient(ellipse at 38% 22%, rgba(255, 255, 255, 0.95) 0%, rgba(255, 255, 255, 0.45) 28%, transparent 62%)'
                }}
              />

              {/* Bottom Rim Reflection */}
              <div
                className="absolute inset-0 rounded-full pointer-events-none"
                style={{
                  background: 'radial-gradient(circle at 50% 92%, rgba(255, 255, 255, 0.6) 0%, rgba(189, 236, 245, 0.35) 25%, transparent 55%)'
                }}
              />
            </div>

            {/* Centered Deep Navy Plus (+) Icon */}
            <div className="relative z-10 flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
              <svg
                viewBox="0 0 64 64"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-[clamp(36px,6vw,60px)] h-[clamp(36px,6vw,60px)]"
              >
                <path
                  d="M32 14V50M14 32H50"
                  stroke="#202A46"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </button>
        </div>
      </div>

      {/* Embedded Custom Keyframe Animations */}
      <style>{`
        @keyframes vibe-orb-float {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-4px);
          }
        }
        @keyframes vibe-iridescent-spin {
          0% {
            transform: rotate(0deg);
          }
          100% {
            transform: rotate(360deg);
          }
        }
        @media (prefers-reduced-motion: reduce) {
          button[aria-label="Create new"] {
            animation: none !important;
          }
          div[style*="vibe-iridescent-spin"] {
            animation: none !important;
          }
        }
      `}</style>
    </nav>
  );
};

export default FloatingNavigationDock;
