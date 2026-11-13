import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';

const getRouteColor = (pathname) => {
  if (pathname.startsWith('/movies')) return '#6366F1';
  if (pathname.startsWith('/anime')) return '#F43F5E';
  if (pathname.startsWith('/games')) return '#22D3EE';
  if (pathname.startsWith('/music')) return '#A855F7';
  if (pathname.startsWith('/admin')) return '#10B981';
  return '#FFC900';
};

const RouteProgressBar = () => {
  const location = useLocation();
  const [isNavigating, setIsNavigating] = useState(false);
  const color = getRouteColor(location.pathname);

  useEffect(() => {
    setIsNavigating(true);
    const timer = setTimeout(() => {
      setIsNavigating(false);
    }, 450);

    return () => clearTimeout(timer);
  }, [location.pathname, location.search]);

  return (
    <AnimatePresence>
      {isNavigating && (
        <div className="fixed top-0 left-0 right-0 h-[2.5px] z-[99999] pointer-events-none overflow-hidden">
          {/* Laser Head Glow */}
          <motion.div
            initial={{ x: '-100%', opacity: 1 }}
            animate={{
              x: '0%',
              opacity: [1, 1, 0],
              transition: {
                x: { duration: 0.42, ease: [0.16, 1, 0.3, 1] },
                opacity: { duration: 0.45, times: [0, 0.75, 1] }
              }
            }}
            exit={{ opacity: 0 }}
            className="w-full h-full relative"
            style={{
              backgroundColor: color,
              boxShadow: `0 0 12px ${color}, 0 0 24px ${color}`
            }}
          >
            <div
              className="absolute right-0 top-0 bottom-0 w-24 blur-sm"
              style={{ backgroundColor: color }}
            />
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default RouteProgressBar;
