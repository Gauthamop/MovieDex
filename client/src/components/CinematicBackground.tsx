'use client';

import { useEffect, useState } from 'react';
import { FastAverageColor } from 'fast-average-color';
import { motion } from 'framer-motion';

interface CinematicBackgroundProps {
  imageUrl?: string;
}

export default function CinematicBackground({ imageUrl }: CinematicBackgroundProps) {
  const [color, setColor] = useState<string>('rgba(9, 9, 11, 1)'); // Default dark zinc

  useEffect(() => {
    if (!imageUrl) {
      setColor('rgba(9, 9, 11, 1)');
      return;
    }

    const fac = new FastAverageColor();
    fac.getColorAsync(imageUrl)
      .then(color => {
        setColor(color.rgba);
      })
      .catch(e => {
        console.error('Failed to extract color:', e);
        setColor('rgba(9, 9, 11, 1)');
      });

    return () => fac.destroy();
  }, [imageUrl]);

  return (
    <div className="fixed inset-0 z-[-1] overflow-hidden pointer-events-none">
      <motion.div
        className="absolute -inset-[50%] opacity-40 blur-[120px] rounded-full"
        animate={{
          background: `radial-gradient(circle at 50% 50%, ${color} 0%, rgba(9, 9, 11, 0) 70%)`
        }}
        transition={{ duration: 2, ease: "easeInOut" }}
      />
      {/* A dark overlay to ensure text readability (Apple TV style) */}
      <div className="absolute inset-0 bg-black/60" />
    </div>
  );
}
