'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface Point {
  x: number;
  y: number;
  id: number;
}

export default function CursorTrail() {
  const [trail, setTrail] = useState<Point[]>([]);

  useEffect(() => {
    let idCounter = 0;

    const handleMouseMove = (e: MouseEvent) => {
      const newPoint = { x: e.clientX, y: e.clientY, id: idCounter++ };
      
      setTrail((prev) => {
        const newTrail = [...prev, newPoint];
        // Keep only the last 15 points
        return newTrail.slice(-15);
      });
    };

    window.addEventListener('mousemove', handleMouseMove);

    // Cleanup interval to fade out trail when mouse stops
    const cleanupInterval = setInterval(() => {
      setTrail((prev) => (prev.length > 0 ? prev.slice(1) : []));
    }, 50);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      clearInterval(cleanupInterval);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-[100] overflow-hidden">
      <AnimatePresence>
        {trail.map((point, index) => (
          <motion.div
            key={point.id}
            initial={{ opacity: 0.8, scale: 1 }}
            animate={{ opacity: 0, scale: 0 }}
            exit={{ opacity: 0, scale: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="absolute rounded-full"
            style={{
              left: point.x - 8, // center the 16x16 circle
              top: point.y - 8,
              width: `${16 - (15 - index)}px`, // Get smaller towards the tail
              height: `${16 - (15 - index)}px`,
              backgroundColor: index > 12 ? '#ffffff' : '#fbbf24', // White core for the very front
              boxShadow: '0 0 10px #fbbf24, 0 0 20px #fbbf24, 0 0 30px rgba(251, 191, 36, 0.5)',
            }}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
