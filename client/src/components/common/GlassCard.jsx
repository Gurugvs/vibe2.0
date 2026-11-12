import React from 'react';

const GlassCard = ({
  children,
  className = '',
  hoverEffect = true,
  elevated = false,
  onClick,
  ...props
}) => {
  return (
    <div
      onClick={onClick}
      className={`
        relative rounded-2xl overflow-hidden
        ${elevated ? 'liquid-glass-elevated' : 'liquid-glass'}
        ${hoverEffect ? 'transition-all duration-300 hover:-translate-y-1 hover:shadow-lg' : ''}
        ${onClick ? 'cursor-pointer' : ''}
        ${className}
      `}
      {...props}
    >
      {/* Subtle glass reflection highlight */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent pointer-events-none" />
      {children}
    </div>
  );
};

export default GlassCard;
