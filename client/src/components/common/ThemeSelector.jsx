import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Palette, Check, Sparkles, RefreshCw, X } from 'lucide-react';
import { useTheme } from '../../themes/ThemeContext';

export const ThemeQuickDropdown = ({ isOpen, onClose, align = 'right' }) => {
  const { currentTheme, allThemes, themeChoice, isAuto, setTheme } = useTheme();

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 8 }}
        transition={{ type: 'spring', stiffness: 400, damping: 28 }}
        className={`
          absolute ${align === 'right' ? 'right-0' : 'left-0'} mt-3 w-80 sm:w-96 z-50
          bg-[#07090f]/95 backdrop-blur-3xl rounded-3xl p-4 border border-white/15
          shadow-[0_25px_60px_rgba(0,0,0,0.95)] select-none
        `}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-3">
          <div className="flex items-center gap-2">
            <Palette className="w-4 h-4 text-[#22D3EE]" />
            <h4 className="text-sm font-black text-white tracking-wide">Website Themes</h4>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-white/50 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Dynamic Mode Button */}
        <button
          onClick={() => setTheme('auto')}
          className={`w-full flex items-center justify-between p-3 rounded-2xl mb-3 border transition-all ${
            isAuto
              ? 'bg-white/15 border-white/30 text-white shadow-lg'
              : 'bg-white/[0.03] border-white/10 text-white/70 hover:bg-white/10 hover:text-white'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-[#6366F1] via-[#F43F5E] to-[#FFC900] flex items-center justify-center shadow-md">
              <Sparkles className="w-3.5 h-3.5 text-white animate-spin-slow" />
            </div>
            <div className="text-left">
              <span className="text-xs font-bold block">Dynamic Section Sync</span>
              <span className="text-[10px] text-white/50 block">Theme auto-adapts as you browse</span>
            </div>
          </div>
          {isAuto && <Check className="w-4 h-4 text-[#39FF88]" />}
        </button>

        {/* Theme Grid */}
        <div className="grid grid-cols-2 gap-2 max-h-72 overflow-y-auto pr-1 scrollbar-thin scrollbar-thumb-white/20">
          {Object.values(allThemes).map((t) => {
            const isSelected = !isAuto && themeChoice === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTheme(t.id)}
                className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-left transition-all group ${
                  isSelected
                    ? 'border-white/40 bg-white/15 shadow-md'
                    : 'border-white/5 bg-white/[0.02] hover:bg-white/10 hover:border-white/20'
                }`}
              >
                {/* Color Swatch Dot */}
                <div
                  className="w-5 h-5 rounded-full flex-shrink-0 border border-white/20 shadow-sm relative flex items-center justify-center transition-transform group-hover:scale-110"
                  style={{ backgroundColor: t.accent, boxShadow: `0 0 10px ${t.accent}66` }}
                >
                  {isSelected && <Check className="w-3 h-3 text-black font-black" />}
                </div>

                <div className="min-w-0 flex-1">
                  <span className="text-xs font-bold text-white block truncate">{t.name}</span>
                  <span className="text-[10px] text-white/50 block truncate">{t.tag}</span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between text-[11px] text-white/40">
          <span>Active: <strong className="text-white">{allThemes[currentTheme]?.name}</strong></span>
          <span className="font-mono">{isAuto ? 'AUTO' : 'CUSTOM'}</span>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export const ThemeStudioPanel = () => {
  const { currentTheme, allThemes, themeChoice, isAuto, setTheme } = useTheme();

  return (
    <div className="liquid-glass rounded-3xl p-6 sm:p-8 border border-white/15 space-y-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <Palette className="w-5 h-5 text-[#22D3EE]" />
            <h3 className="text-lg sm:text-xl font-black text-white">Appearance & Theme Studio</h3>
          </div>
          <p className="text-xs sm:text-sm text-white/60">
            Personalize your VIBE visual atmosphere, glass reflections, and ambient color glows.
          </p>
        </div>

        <button
          onClick={() => setTheme('auto')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
            isAuto
              ? 'bg-[#39FF88]/20 border-[#39FF88]/40 text-[#39FF88]'
              : 'liquid-glass border-white/20 text-white hover:bg-white/10'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>{isAuto ? 'Dynamic Sync Active' : 'Enable Dynamic Sync'}</span>
        </button>
      </div>

      {/* Grid of Theme Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {Object.values(allThemes).map((t) => {
          const isSelected = !isAuto && themeChoice === t.id;
          const isCurrentlyActive = currentTheme === t.id;

          return (
            <button
              key={t.id}
              onClick={() => setTheme(t.id)}
              className={`p-4 rounded-2xl border text-left transition-all duration-300 relative overflow-hidden group ${
                isSelected
                  ? 'border-white/40 bg-white/15 shadow-[0_10px_30px_rgba(0,0,0,0.6)] scale-[1.02]'
                  : 'border-white/10 bg-white/[0.03] hover:bg-white/[0.08] hover:border-white/25'
              }`}
            >
              {/* Subtle Ambient Color Glow */}
              <div
                className="absolute -top-10 -right-10 w-28 h-28 rounded-full blur-2xl opacity-20 pointer-events-none group-hover:opacity-40 transition-opacity"
                style={{ backgroundColor: t.accent }}
              />

              <div className="flex items-center justify-between mb-3 relative z-10">
                {/* Accent Swatch & Preview Bar */}
                <div className="flex items-center gap-2">
                  <div
                    className="w-4 h-4 rounded-full border border-white/30 shadow-md"
                    style={{ backgroundColor: t.accent, boxShadow: `0 0 12px ${t.accent}88` }}
                  />
                  <span className="text-[11px] font-mono tracking-wider font-bold uppercase text-white/50">
                    {t.tag}
                  </span>
                </div>

                {isSelected ? (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#39FF88]/20 text-[#39FF88] border border-[#39FF88]/40 flex items-center gap-1">
                    <Check className="w-3 h-3" /> Selected
                  </span>
                ) : isCurrentlyActive && isAuto ? (
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/10 text-white/80 border border-white/20">
                    Live Auto
                  </span>
                ) : null}
              </div>

              <div className="space-y-1 relative z-10">
                <h4 className="text-sm font-extrabold text-white group-hover:text-white transition-colors">
                  {t.name}
                </h4>
                <p className="text-xs text-white/60 line-clamp-2">
                  {t.description}
                </p>
              </div>

              {/* Theme Palette Strip Preview */}
              <div className="mt-3.5 pt-3 border-t border-white/10 flex items-center gap-1.5 relative z-10">
                <div className="flex-1 h-2 rounded-full" style={{ backgroundColor: t.bg, border: '1px solid rgba(255,255,255,0.2)' }} title="Background" />
                <div className="flex-1 h-2 rounded-full" style={{ backgroundColor: t.surface }} title="Glass Surface" />
                <div className="flex-1 h-2 rounded-full" style={{ backgroundColor: t.border }} title="Border Reflection" />
                <div className="flex-1 h-2 rounded-full" style={{ backgroundColor: t.accent, boxShadow: `0 0 8px ${t.accent}` }} title="Accent Glow" />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
