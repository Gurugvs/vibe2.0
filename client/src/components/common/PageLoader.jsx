import React from 'react';
import { motion } from 'framer-motion';
import { useLocation } from 'react-router-dom';

const getThemeColor = (pathname = '') => {
  if (pathname.startsWith('/movies')) return { hex: '#6366F1', name: 'Movies', label: 'CINEMATIC RELEASES' };
  if (pathname.startsWith('/anime')) return { hex: '#F43F5E', name: 'Anime', label: 'ANIME CATALOG' };
  if (pathname.startsWith('/games')) return { hex: '#22D3EE', name: 'Games', label: 'INTERACTIVE ARCADE' };
  if (pathname.startsWith('/music')) return { hex: '#A855F7', name: 'Music', label: 'LOSSLESS AUDIO STREAM' };
  if (pathname.startsWith('/admin')) return { hex: '#10B981', name: 'Admin', label: 'ENTERPRISE SYSTEM' };
  return { hex: '#FFC900', name: 'Vibe', label: 'ENTERTAINMENT HUB' };
};

const PageLoader = ({ text, fullScreen = false, minHeight = 'min-h-[60vh]', className = '' }) => {
  const location = useLocation();
  const theme = getThemeColor(location.pathname);

  return (
    <div
      className={`w-full flex flex-col items-center justify-center p-8 select-none ${
        fullScreen ? 'fixed inset-0 z-50 bg-[#08090B]/95 backdrop-blur-2xl' : minHeight
      } ${className}`}
    >
      <div className="relative flex flex-col items-center">
        {/* Ambient Neon Radial Halo */}
        <motion.div
          animate={{
            scale: [1, 1.3, 1],
            opacity: [0.25, 0.55, 0.25]
          }}
          transition={{
            duration: 2.2,
            repeat: Infinity,
            ease: 'easeInOut'
          }}
          className="absolute -inset-10 rounded-full blur-3xl pointer-events-none"
          style={{ backgroundColor: `${theme.hex}35` }}
        />

        {/* Triple Orbital Soundwave Rings */}
        <div className="relative w-28 h-28 sm:w-32 sm:h-32 flex items-center justify-center">
          {/* Outer Dashed Orbit */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
            className="absolute inset-0 rounded-full border border-dashed"
            style={{ borderColor: `${theme.hex}50` }}
          />

          {/* Middle Counter-Rotating Glow Ring */}
          <motion.div
            animate={{ rotate: -360 }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'linear' }}
            className="absolute inset-2 rounded-full border-t-2 border-b-2"
            style={{ borderColor: theme.hex, boxShadow: `0 0 16px ${theme.hex}60` }}
          />

          {/* Inner Pulsing Glass Capsule */}
          <motion.div
            animate={{ scale: [0.95, 1.05, 0.95] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
            className="relative w-16 h-16 sm:w-18 sm:h-18 rounded-2xl bg-[#0B0D13]/90 backdrop-blur-xl border border-white/20 flex flex-col items-center justify-center shadow-2xl overflow-hidden"
          >
            {/* Top Logo Glyph */}
            <span
              className="text-xs font-black tracking-widest font-mono"
              style={{ color: theme.hex }}
            >
              VIBE
            </span>

            {/* Live Equalizer Spectrum Bars */}
            <div className="flex items-end gap-1 mt-1.5 h-4">
              <span className="w-1 bg-current rounded-full animate-eq-1" style={{ color: theme.hex }} />
              <span className="w-1 bg-current rounded-full animate-eq-2" style={{ color: theme.hex }} />
              <span className="w-1 bg-current rounded-full animate-eq-3" style={{ color: theme.hex }} />
              <span className="w-1 bg-current rounded-full animate-eq-4" style={{ color: theme.hex }} />
              <span className="w-1 bg-current rounded-full animate-eq-2" style={{ color: theme.hex }} />
            </div>
          </motion.div>
        </div>

        {/* Dynamic Typography & Shimmer Progress Bar */}
        <div className="mt-6 flex flex-col items-center text-center space-y-2.5">
          <div className="flex items-center gap-2">
            <span
              className="w-2 h-2 rounded-full animate-ping"
              style={{ backgroundColor: theme.hex }}
            />
            <span className="text-[11px] font-mono font-bold tracking-widest uppercase text-white/80">
              {text || `TUNING ${theme.label}`}
            </span>
          </div>

          {/* Sleek Gradient Pill Loading Bar */}
          <div className="w-40 h-1 rounded-full bg-white/10 overflow-hidden relative">
            <motion.div
              animate={{
                x: ['-100%', '100%']
              }}
              transition={{
                duration: 1.1,
                repeat: Infinity,
                ease: 'easeInOut'
              }}
              className="w-full h-full rounded-full"
              style={{
                backgroundColor: theme.hex,
                boxShadow: `0 0 10px ${theme.hex}`
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default PageLoader;
