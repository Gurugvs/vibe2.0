import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Palette, Check, Sparkles, RefreshCw, X } from 'lucide-react';
import { useTheme } from '../../themes/ThemeContext';

export const ThemeQuickDropdown = ({ isOpen, onClose, align = 'right' }) => {
  const { currentTheme, allThemes, themeChoice, isAuto, setTheme } = useTheme();

  return (
    <AnimatePresence>
      {isOpen && (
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
      )}
    </AnimatePresence>
  );
};

export const ThemeStudioPanel = () => {
  const { currentTheme, allThemes, themeChoice, isAuto, setTheme } = useTheme();
  const activeConfig = allThemes[currentTheme] || Object.values(allThemes)[0];

  return (
    <div className="space-y-5">
      {/* Dynamic Island Header Pill */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-3xl sm:rounded-full bg-[#090B10]/95 backdrop-blur-2xl px-5 py-3 border border-white/15 shadow-[0_12px_36px_rgba(0,0,0,0.75)] relative overflow-hidden">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 inset-x-10 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent"
        />
        <div className="flex items-center gap-3">
          <span
            className="w-3 h-3 rounded-full animate-smooth-aura flex-shrink-0"
            style={{
              backgroundColor: activeConfig?.accent || '#22D3EE',
              boxShadow: `0 0 12px ${activeConfig?.accent || '#22D3EE'}`
            }}
          />
          <div>
            <h3 className="text-sm sm:text-base font-black text-white leading-tight flex items-center gap-2">
              <Palette className="w-4 h-4 text-[#22D3EE]" />
              <span>Appearance & Theme Studio</span>
            </h3>
            <p className="text-[11px] text-white/50">
              Active: <span className="text-white/80 font-semibold">{activeConfig?.name}</span>
            </p>
          </div>
        </div>

        <motion.button
          type="button"
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setTheme('auto')}
          className={`flex items-center justify-center gap-2 px-4 py-1.5 rounded-full text-xs font-bold border transition-all duration-300 cursor-pointer ${
            isAuto
              ? 'bg-[#39FF88]/20 border-[#39FF88]/45 text-[#39FF88] shadow-[0_0_18px_rgba(57,255,136,0.25)]'
              : 'bg-white/[0.06] border-white/15 text-white/80 hover:text-white hover:bg-white/15'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>{isAuto ? 'Dynamic Sync Active' : 'Enable Dynamic Sync'}</span>
        </motion.button>
      </div>

      {/* Dynamic Island Theme Capsules Container */}
      <div className="rounded-[28px] bg-[#090B10]/90 backdrop-blur-2xl p-5 sm:p-6 border border-white/15 shadow-[0_20px_50px_rgba(0,0,0,0.8)] relative overflow-hidden">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 inset-x-12 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {Object.values(allThemes).map((t, idx) => {
            const isSelected = !isAuto && themeChoice === t.id;
            const isCurrentlyActive = currentTheme === t.id;

            return (
              <motion.button
                key={t.id}
                type="button"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: idx * 0.03, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ y: -3, scale: 1.015 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => setTheme(t.id)}
                className={`p-4 rounded-2xl border text-left transition-colors duration-300 relative overflow-hidden group cursor-pointer ${
                  isSelected || (isCurrentlyActive && isAuto)
                    ? 'border-white/35 bg-white/[0.09] shadow-[0_12px_30px_rgba(0,0,0,0.6)]'
                    : 'border-white/10 bg-white/[0.025] hover:bg-white/[0.06] hover:border-white/25'
                }`}
              >
                {/* Morphing Dynamic Island Active Glow */}
                {(isSelected || (isCurrentlyActive && isAuto)) && (
                  <motion.div
                    layoutId="activeThemeIslandGlow"
                    transition={{ type: 'spring', stiffness: 320, damping: 28 }}
                    className="absolute inset-0 rounded-2xl pointer-events-none"
                    style={{
                      boxShadow: `inset 0 0 24px ${t.accent}25, 0 0 20px ${t.accent}20`,
                      border: `1px solid ${t.accent}66`
                    }}
                  />
                )}

                {/* Subtle Ambient Color Glow */}
                <div
                  className="absolute -top-10 -right-10 w-28 h-28 rounded-full blur-2xl opacity-20 pointer-events-none group-hover:opacity-45 transition-opacity duration-500"
                  style={{ backgroundColor: t.accent }}
                />

                <div className="flex items-center justify-between mb-3 relative z-10">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-3.5 h-3.5 rounded-full border border-white/30"
                      style={{ backgroundColor: t.accent, boxShadow: `0 0 10px ${t.accent}` }}
                    />
                    <span className="text-[11px] font-mono tracking-wider font-bold uppercase text-white/55">
                      {t.tag}
                    </span>
                  </div>

                  {isSelected ? (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#39FF88]/20 text-[#39FF88] border border-[#39FF88]/40 flex items-center gap-1">
                      <Check className="w-3 h-3" /> Selected
                    </span>
                  ) : isCurrentlyActive && isAuto ? (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/10 text-white/85 border border-white/20">
                      Live Auto
                    </span>
                  ) : null}
                </div>

                <div className="space-y-1 relative z-10">
                  <h4 className="text-sm font-extrabold text-white">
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
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
