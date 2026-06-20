'use client';

import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { Heart, BookmarkPlus, BookmarkCheck } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function MovieUserActions({ movieId }: { movieId: string }) {
  const { user, token, setUser } = useAuth();
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  const isFavorite = user?.favorites?.includes(movieId);
  const isInWatchlist = user?.watchlist?.includes(movieId);

  const handleAction = async (action: 'favorites' | 'watchlist') => {
    if (!user || !token) {
      router.push('/login');
      return;
    }
    
    setIsLoading(true);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';
      const res = await fetch(`${apiUrl}/api/user/${action}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ movieId })
      });
      
      if (res.ok) {
        const data = await res.json();
        setUser(prev => prev ? { ...prev, [action]: data[action] } : null);
      }
    } catch (err) {
      console.error(`Failed to update ${action}`, err);
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="flex gap-3">
        <button 
          onClick={() => router.push('/login')}
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-white/70 hover:text-white hover:bg-white/10 transition-colors text-sm font-medium"
        >
          <Heart className="w-4 h-4" />
          Favorite
        </button>
        <button 
          onClick={() => router.push('/login')}
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 text-white/70 hover:text-white hover:bg-white/10 transition-colors text-sm font-medium"
        >
          <BookmarkPlus className="w-4 h-4" />
          Watchlist
        </button>
      </div>
    );
  }

  return (
    <div className="flex gap-3">
      <button 
        onClick={() => handleAction('favorites')}
        disabled={isLoading}
        className={`flex items-center gap-2 px-4 py-2 rounded-full border transition-all text-sm font-medium ${
          isFavorite 
            ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400 hover:bg-emerald-500/30' 
            : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10 hover:text-white'
        }`}
      >
        <Heart className={`w-4 h-4 ${isFavorite ? 'fill-emerald-400' : ''}`} />
        {isFavorite ? 'Favorited' : 'Favorite'}
      </button>
      
      <button 
        onClick={() => handleAction('watchlist')}
        disabled={isLoading}
        className={`flex items-center gap-2 px-4 py-2 rounded-full border transition-all text-sm font-medium ${
          isInWatchlist 
            ? 'bg-primary/20 border-primary/50 text-primary hover:bg-primary/30' 
            : 'bg-white/5 border-white/10 text-white/70 hover:text-white hover:bg-white/10'
        }`}
      >
        {isInWatchlist ? <BookmarkCheck className="w-4 h-4" /> : <BookmarkPlus className="w-4 h-4" />}
        {isInWatchlist ? 'On Watchlist' : 'Watchlist'}
      </button>
    </div>
  );
}
