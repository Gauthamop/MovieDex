'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Heart, Bookmark, Film, ArrowLeft, Loader2 } from 'lucide-react';
import { getImageUrl } from '@/lib/tmdb';
import { Suspense } from 'react';

interface MovieCard {
  id: number;
  title: string;
  poster_path: string;
  vote_average: number;
  release_date: string;
}

async function fetchMovieDetails(id: string): Promise<MovieCard | null> {
  try {
    const res = await fetch(
      `https://api.themoviedb.org/3/movie/${id}?api_key=${process.env.NEXT_PUBLIC_TMDB_API_KEY}`
    );
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

function MoviePosterCard({ movie }: { movie: MovieCard }) {
  return (
    <Link href={`/movie/${movie.id}`} className="group relative rounded-xl overflow-hidden aspect-[2/3] block bg-white/5 border border-white/10 hover:border-primary/50 transition-all hover:scale-[1.02] shadow-lg">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={getImageUrl(movie.poster_path, 'w500')}
        alt={movie.title}
        className="w-full h-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
        <div>
          <p className="text-white text-sm font-semibold leading-tight">{movie.title}</p>
          <p className="text-white/60 text-xs">{movie.release_date?.split('-')[0]}</p>
        </div>
      </div>
    </Link>
  );
}

function MovieGrid({ ids, emptyMessage }: { ids: string[]; emptyMessage: string }) {
  const [movies, setMovies] = useState<MovieCard[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!ids || ids.length === 0) {
      setLoading(false);
      return;
    }
    setLoading(true);
    Promise.all(ids.map(id => fetchMovieDetails(id)))
      .then(results => setMovies(results.filter(Boolean) as MovieCard[]))
      .finally(() => setLoading(false));
  }, [ids]);

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  if (movies.length === 0) {
    return (
      <div className="flex flex-col items-center gap-3 py-12 text-center">
        <Film className="w-12 h-12 text-white/20" />
        <p className="text-white/50 text-sm">{emptyMessage}</p>
        <Link href="/" className="text-primary text-sm font-medium hover:underline">Browse Movies →</Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
      {movies.map(movie => (
        <MoviePosterCard key={movie.id} movie={movie} />
      ))}
    </div>
  );
}

function ProfileContent() {
  const { user, isLoading, logout } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialTab = searchParams.get('tab') as 'favorites' | 'watchlist' | null;
  const [activeTab, setActiveTab] = useState<'favorites' | 'watchlist'>(
    initialTab && ['favorites', 'watchlist'].includes(initialTab) ? initialTab : 'favorites'
  );

  useEffect(() => {
    if (initialTab && ['favorites', 'watchlist'].includes(initialTab)) {
      setActiveTab(initialTab);
    }
  }, [initialTab]);

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login');
    }
  }, [user, isLoading, router]);

  if (isLoading || !user) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-screen-xl mx-auto w-full px-6 xl:px-12 py-8">
      {/* Header */}
      <div className="flex items-start justify-between mb-10">
        <div className="flex items-center gap-4">
          <Link href="/" className="p-2 bg-white/5 hover:bg-white/10 rounded-full text-white/60 hover:text-white transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary to-emerald-700 flex items-center justify-center text-white font-bold text-xl">
                {user.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">{user.name}</h1>
                <p className="text-white/50 text-sm">{user.email}</p>
              </div>
            </div>
          </div>
        </div>
        <button
          onClick={logout}
          className="text-sm text-white/50 hover:text-red-400 transition-colors border border-white/10 hover:border-red-500/30 px-4 py-2 rounded-full"
        >
          Log Out
        </button>
      </div>

      {/* Stats Bar */}
      <div className="flex gap-6 mb-8 pb-8 border-b border-white/10">
        <div className="flex items-center gap-2 text-sm">
          <Heart className="w-4 h-4 text-emerald-400 fill-emerald-400" />
          <span className="text-white font-semibold">{user.favorites?.length ?? 0}</span>
          <span className="text-white/50">Favorites</span>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <Bookmark className="w-4 h-4 text-primary" />
          <span className="text-white font-semibold">{user.watchlist?.length ?? 0}</span>
          <span className="text-white/50">Watchlist</span>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="flex gap-2 mb-8">
        <button
          onClick={() => setActiveTab('favorites')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-all ${
            activeTab === 'favorites'
              ? 'bg-emerald-500/20 border border-emerald-500/50 text-emerald-300'
              : 'bg-white/5 border border-white/10 text-white/60 hover:text-white'
          }`}
        >
          <Heart className={`w-4 h-4 ${activeTab === 'favorites' ? 'fill-emerald-400' : ''}`} />
          Favorites
        </button>
        <button
          onClick={() => setActiveTab('watchlist')}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-all ${
            activeTab === 'watchlist'
              ? 'bg-primary/20 border border-primary/50 text-primary'
              : 'bg-white/5 border border-white/10 text-white/60 hover:text-white'
          }`}
        >
          <Bookmark className="w-4 h-4" />
          To Watch
        </button>
      </div>

      {/* Movie Grid */}
      {activeTab === 'favorites' && (
        <MovieGrid
          ids={user.favorites ?? []}
          emptyMessage="You haven't favorited any movies yet."
        />
      )}
      {activeTab === 'watchlist' && (
        <MovieGrid
          ids={user.watchlist ?? []}
          emptyMessage="Your watchlist is empty. Add movies you want to see!"
        />
      )}
    </div>
  );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-primary animate-spin" />
      </div>
    }>
      <ProfileContent />
    </Suspense>
  );
}
