'use client';

import { useState } from 'react';
import { Star, EyeOff } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ReviewCardProps {
  author: string;
  rating: number; // 1-5
  content: string;
  isSpoiler: boolean;
  vibeTags: string[];
}

export default function ReviewCard({ author, rating, content, isSpoiler, vibeTags }: ReviewCardProps) {
  const [revealed, setRevealed] = useState(!isSpoiler);
  const [optimisticRating, setOptimisticRating] = useState(rating);

  return (
    <div className="glass p-6 rounded-2xl flex flex-col gap-4 relative overflow-hidden group">
      <div className="flex items-center justify-between">
        <h4 className="font-semibold text-white/90">{author}</h4>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button 
              key={star}
              onClick={() => setOptimisticRating(star)}
              className="focus:outline-none transition-transform hover:scale-110 active:scale-95"
            >
              <Star 
                className={`w-4 h-4 ${star <= optimisticRating ? 'fill-primary text-primary' : 'text-white/20'}`} 
              />
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-2 flex-wrap">
        {vibeTags.map((tag) => (
          <span 
            key={tag} 
            className="px-2.5 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-white/70"
          >
            #{tag}
          </span>
        ))}
      </div>

      <div className="relative">
        <p className={`text-white/80 text-sm leading-relaxed transition-all duration-500 ${!revealed ? 'blur-md select-none' : ''}`}>
          {content}
        </p>

        <AnimatePresence>
          {!revealed && (
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 flex items-center justify-center"
            >
              <button 
                onClick={() => setRevealed(true)}
                className="flex items-center gap-2 bg-black/60 backdrop-blur-md px-4 py-2 rounded-full text-sm font-medium text-white hover:bg-black/80 transition-colors border border-white/10"
              >
                <EyeOff className="w-4 h-4" />
                Reveal Spoiler
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
