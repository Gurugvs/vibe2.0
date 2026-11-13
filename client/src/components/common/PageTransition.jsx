import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation } from 'react-router-dom';

const getThemeColor = (pathname = '') => {
  if (pathname.startsWith('/movies')) return '#6366F1';
  if (pathname.startsWith('/anime')) return '#F43F5E';
  if (pathname.startsWith('/games')) return '#22D3EE';
  if (pathname.startsWith('/music')) return '#A855F7';
  if (pathname.startsWith('/admin')) return '#10B981';
  return '#FFC900';
};

const pageVariants = {
  initial: {
    opacity: 0,
    y: 16,
    scale: 0.992,
    filter: 'blur(5px)'
  },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    filter: 'blur(0px)',
    transition: {
      duration: 0.38,
      ease: [0.16, 1, 0.3, 1]
    }
  },
  exit: {
    opacity: 0,
    y: -10,
    scale: 0.995,
    filter: 'blur(4px)',
    transition: {
      duration: 0.22,
      ease: [0.25, 1, 0.5, 1]
    }
  }
};

const PageTransition = ({ children, className = '' }) => {
  const location = useLocation();
  const [isOpening, setIsOpening] = useState(true);
  const themeColor = getThemeColor(location.pathname);

  useEffect(() => {
    // Instant scroll restoration to top on page mount
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    setIsOpening(true);
    const timer = setTimeout(() => {
      setIsOpening(false);
    }, 320);

    return () => clearTimeout(timer);
  }, [location.pathname]);

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className={`w-full min-h-full flex-1 flex flex-col relative ${className}`}
    >
      {/* Page Opening Aura Shimmer Animation */}
      <AnimatePresence>
        {isOpening && (
          <motion.div
            initial={{ opacity: 0.85 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.32, ease: 'easeOut' }}
            className="fixed inset-0 pointer-events-none z-30 flex items-center justify-center backdrop-blur-[2px]"
          >
            {/* Center Opening Holographic Frequency Wave */}
            <motion.div
              initial={{ scale: 0.85, opacity: 1 }}
              animate={{ scale: 1.45, opacity: 0 }}
              transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
              className="w-52 h-52 rounded-full border border-white/20 blur-sm pointer-events-none"
              style={{
                boxShadow: `0 0 60px ${themeColor}45, inset 0 0 30px ${themeColor}35`
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {children}
    </motion.div>
  );
};

export default PageTransition;
