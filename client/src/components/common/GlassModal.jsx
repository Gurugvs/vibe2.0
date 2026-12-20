import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

const GlassModal = ({
  isOpen,
  onClose,
  title,
  children,
  maxWidth = 'max-w-2xl',
  fullScreen = false,
  className = ''
}) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = 'unset';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const modalContent = (
    <div className={`fixed inset-0 z-[9999] flex items-center justify-center ${fullScreen ? 'p-0' : 'p-3 sm:p-6 overflow-y-auto'}`}>
      {/* Full Viewport Dark Backdrop */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 bg-black/85 backdrop-blur-xl"
        onClick={onClose}
      />

      {/* Centered Modal Window */}
      <motion.div
        initial={{ opacity: 0, scale: fullScreen ? 0.98 : 0.95, y: fullScreen ? 0 : 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: fullScreen ? 0.98 : 0.95, y: fullScreen ? 0 : 15 }}
        transition={{ type: 'spring', stiffness: 380, damping: 28 }}
        className={`
          relative w-full z-10
          bg-[#0B0E17]/98 backdrop-blur-3xl
          border border-white/15 text-white
          shadow-[0_25px_70px_rgba(0,0,0,0.95),0_0_30px_rgba(57,255,136,0.08)]
          flex flex-col
          ${fullScreen
            ? 'h-full max-w-none max-h-none rounded-none p-5 sm:p-8'
            : `${maxWidth} rounded-3xl p-5 sm:p-7 my-auto max-h-[90vh]`}
          ${className}
        `}
      >
        {/* Top Specular Liquid Glass Ridge */}
        <div className="absolute inset-x-0 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-emerald-400/50 to-transparent pointer-events-none rounded-t-3xl" />

        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-4 flex-shrink-0">
          <h3 className="text-lg sm:text-xl font-black tracking-tight text-white flex items-center gap-2">
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-white/50 hover:text-white hover:bg-white/10 transition-colors"
            title="Close modal (Esc)"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body with Clean Scrollbar */}
        <div className="overflow-y-auto flex-1 pr-1.5 space-y-4 text-xs sm:text-sm">
          {children}
        </div>
      </motion.div>
    </div>
  );

  return typeof document !== 'undefined'
    ? createPortal(modalContent, document.body)
    : null;
};

export default GlassModal;
