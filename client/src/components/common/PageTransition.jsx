import React, { useEffect } from 'react';
import { motion } from 'framer-motion';

const PageTransition = ({ children, className = '' }) => {
  useEffect(() => {
    // Instant scroll restoration to top on page mount
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: 'easeOut' }}
      className={`w-full min-h-full flex-1 flex flex-col relative ${className}`}
    >
      {children}
    </motion.div>
  );
};

export default PageTransition;
