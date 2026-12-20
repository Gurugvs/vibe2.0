import React from 'react';
import { useTheme } from '../../themes/ThemeContext';

const GlassButton = ({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  icon: Icon,
  loading = false,
  disabled = false,
  onClick,
  type = 'button',
  ...props
}) => {
  const { currentTheme } = useTheme();

  const sizeClasses = {
    sm: 'px-3 py-1.5 text-xs rounded-xl gap-1.5',
    md: 'px-5 py-2.5 text-sm rounded-xl gap-2 font-medium',
    lg: 'px-7 py-3.5 text-base rounded-2xl gap-2.5 font-semibold',
  };

  // Variant styling respecting the active theme
  let variantStyle = '';

  if (variant === 'primary') {
    if (currentTheme === 'home') {
      variantStyle = 'bg-[#FFC900] text-[#08090B] font-bold hover:shadow-glow-gold hover:bg-[#ffd324]';
    } else if (currentTheme === 'admin') {
      variantStyle = 'bg-[#39FF88] text-[#000000] font-bold hover:shadow-glow-emerald hover:bg-[#52ff97]';
    } else if (currentTheme === 'anime') {
      variantStyle = 'bg-[#F43F5E] text-[#F5F3EF] font-bold hover:shadow-glow-crimson hover:bg-[#fb7185]';
    } else if (currentTheme === 'games') {
      variantStyle = 'bg-[#22D3EE] text-[#08090B] font-bold hover:bg-[#38BDF8] border border-cyan-400/30';
    } else if (currentTheme === 'music') {
      variantStyle = 'bg-[#A855F7] text-[#F5F3EF] font-bold hover:shadow-glow-signal hover:bg-[#b96df8]';
    } else if (currentTheme === 'movies') {
      variantStyle = 'bg-[#6366F1] text-[#F5F3EF] font-bold hover:bg-[#7577f5] border border-indigo-400/30';
    } else {
      variantStyle = 'bg-white text-black font-semibold hover:bg-neutral-200';
    }
  } else if (variant === 'secondary') {
    variantStyle = 'bg-white/10 hover:bg-white/15 text-white border border-white/15 backdrop-blur-md';
  } else if (variant === 'glass') {
    variantStyle = 'liquid-glass hover:bg-white/10 text-white';
  } else if (variant === 'outline') {
    variantStyle = 'border border-white/20 hover:border-white/50 text-white hover:bg-white/5';
  } else if (variant === 'danger') {
    variantStyle = 'bg-red-600 hover:bg-red-500 text-white';
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`
        relative inline-flex items-center justify-center transition-all duration-250 select-none
        active:scale-95 disabled:opacity-50 disabled:pointer-events-none disabled:active:scale-100
        ${sizeClasses[size] || sizeClasses.md}
        ${variantStyle}
        ${className}
      `}
      {...props}
    >
      {loading ? (
        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-current" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
      ) : Icon ? (
        <Icon className="w-4 h-4 flex-shrink-0" />
      ) : null}
      <span>{children}</span>
    </button>
  );
};

export default GlassButton;
