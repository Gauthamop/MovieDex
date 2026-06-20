'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Film, Users, Search, LogOut, Heart, Bookmark, User } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { searchMovies, Movie } from '@/lib/tmdb';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [query, setQuery] = useState('');
  const { user, logout, isLoading } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  const [searchResults, setSearchResults] = useState<Movie[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);

  // Debounced search
  useEffect(() => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      setIsSearching(true);
      const results = await searchMovies(query);
      setSearchResults(results.slice(0, 5)); // Show top 5
      setIsSearching(false);
    }, 300);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      setShowResults(false);
      router.push(`/search?q=${encodeURIComponent(query)}`);
    }
  };

  // Close dropdowns when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <motion.header 
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className="fixed top-0 left-0 right-0 z-50 px-6 py-4"
    >
      <nav className="max-w-6xl mx-auto flex items-center justify-between bg-zinc-900/80 backdrop-blur-2xl border border-amber-500/20 rounded-full px-6 py-3 shadow-[0_0_30px_-10px_rgba(245,158,11,0.15)]">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="bg-amber-500/10 p-2 rounded-full group-hover:bg-amber-500/20 transition-colors border border-amber-500/20">
            <Film className="w-5 h-5 text-amber-400" />
          </div>
          <span className="font-semibold text-lg tracking-tight text-white/90 hidden sm:block">
            MovieDex
          </span>
        </Link>

        <div className="flex-1 max-w-sm mx-4 relative hidden md:block" ref={searchRef}>
          <form onSubmit={handleSearch}>
            <Search className="w-4 h-4 text-amber-500/50 absolute left-3 top-1/2 -translate-y-1/2" />
            <input 
              type="text" 
              placeholder="Search movies..." 
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => setShowResults(true)}
              className="w-full bg-amber-500/5 border border-amber-500/20 rounded-full py-1.5 pl-9 pr-4 text-sm text-white placeholder:text-amber-500/40 focus:outline-none focus:ring-2 focus:ring-amber-500/40 transition-all hover:bg-amber-500/10"
            />
          </form>

          {/* Autocomplete Dropdown */}
          <AnimatePresence>
            {showResults && query.trim().length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute top-full left-0 right-0 mt-2 bg-zinc-900/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl overflow-hidden z-50"
              >
                {isSearching ? (
                  <div className="p-4 text-center text-sm text-white/50">Searching...</div>
                ) : searchResults.length > 0 ? (
                  <div className="max-h-[300px] overflow-y-auto">
                    {searchResults.map((movie) => (
                      <Link
                        key={movie.id}
                        href={`/movie/${movie.id}`}
                        onClick={() => {
                          setShowResults(false);
                          setQuery('');
                        }}
                        className="flex items-center gap-3 p-3 hover:bg-white/5 transition-colors border-b border-white/5 last:border-0"
                      >
                        {movie.poster_path ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img
                            src={`https://image.tmdb.org/t/p/w92${movie.poster_path}`}
                            alt={movie.title}
                            className="w-10 h-14 object-cover rounded"
                          />
                        ) : (
                          <div className="w-10 h-14 bg-white/10 rounded flex items-center justify-center">
                            <Film className="w-4 h-4 text-white/30" />
                          </div>
                        )}
                        <div>
                          <p className="text-sm font-medium text-white line-clamp-1">{movie.title}</p>
                          <p className="text-xs text-white/50">
                            {movie.release_date ? movie.release_date.split('-')[0] : 'N/A'}
                          </p>
                        </div>
                      </Link>
                    ))}
                    <button
                      onClick={handleSearch}
                      className="w-full p-3 text-center text-sm text-primary hover:bg-white/5 transition-colors font-medium border-t border-white/10"
                    >
                      View all results for "{query}"
                    </button>
                  </div>
                ) : (
                  <div className="p-4 text-center text-sm text-white/50">No results found.</div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="flex items-center gap-4 sm:gap-6">
          <Link 
            href="/explore" 
            className="flex items-center gap-2 text-sm font-medium text-white/70 hover:text-white transition-colors"
          >
            <span className="hidden sm:inline">Explore</span>
          </Link>
          <Link 
            href="/match" 
            className="flex items-center gap-2 text-sm font-medium text-white/70 hover:text-white transition-colors"
          >
            <Users className="w-4 h-4" />
            <span className="hidden sm:inline">Join Session</span>
          </Link>
          
          <div className="h-6 w-px bg-white/10 hidden sm:block"></div>

          {!isLoading && (
            <>
              {user ? (
                <div className="relative" ref={dropdownRef}>
                  {/* Avatar Button */}
                  <button
                    onClick={() => setDropdownOpen(prev => !prev)}
                    className="flex items-center gap-2 group"
                  >
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-emerald-700 flex items-center justify-center text-white text-sm font-bold ring-2 ring-transparent group-hover:ring-primary/50 transition-all">
                      {user.name.charAt(0).toUpperCase()}
                    </div>
                    <span className="text-sm font-medium text-white/90 hidden sm:block">{user.name}</span>
                  </button>

                  {/* Dropdown */}
                  <AnimatePresence>
                    {dropdownOpen && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: -8 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: -8 }}
                        transition={{ duration: 0.15 }}
                        className="absolute right-0 top-full mt-3 w-52 bg-zinc-900/95 backdrop-blur-xl border border-white/10 rounded-2xl shadow-2xl py-2 overflow-hidden z-50"
                      >
                        <div className="px-4 py-2 border-b border-white/10 mb-1">
                          <p className="text-xs text-white/50 truncate">{user.email}</p>
                        </div>
                        <Link
                          href="/profile"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-3 px-4 py-2.5 text-sm text-white/80 hover:text-white hover:bg-white/5 transition-colors"
                        >
                          <User className="w-4 h-4" />
                          My Profile
                        </Link>
                        <Link
                          href="/profile?tab=favorites"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-3 px-4 py-2.5 text-sm text-white/80 hover:text-white hover:bg-white/5 transition-colors"
                        >
                          <Heart className="w-4 h-4 text-emerald-400" />
                          Favorites
                          {(user.favorites?.length ?? 0) > 0 && (
                            <span className="ml-auto text-xs bg-emerald-500/20 text-emerald-300 px-1.5 py-0.5 rounded-full">
                              {user.favorites?.length}
                            </span>
                          )}
                        </Link>
                        <Link
                          href="/profile?tab=watchlist"
                          onClick={() => setDropdownOpen(false)}
                          className="flex items-center gap-3 px-4 py-2.5 text-sm text-white/80 hover:text-white hover:bg-white/5 transition-colors"
                        >
                          <Bookmark className="w-4 h-4 text-primary" />
                          To Watch
                          {(user.watchlist?.length ?? 0) > 0 && (
                            <span className="ml-auto text-xs bg-primary/20 text-primary px-1.5 py-0.5 rounded-full">
                              {user.watchlist?.length}
                            </span>
                          )}
                        </Link>
                        <div className="border-t border-white/10 mt-1 pt-1">
                          <button
                            onClick={() => { logout(); setDropdownOpen(false); }}
                            className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-white/60 hover:text-red-400 hover:bg-red-500/5 transition-colors text-left"
                          >
                            <LogOut className="w-4 h-4" />
                            Log Out
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <Link 
                    href="/login"
                    className="text-sm font-medium text-white/70 hover:text-white transition-colors hidden sm:block"
                  >
                    Log In
                  </Link>
                  <Link 
                    href="/register"
                    className="text-sm font-medium bg-primary text-white px-4 py-1.5 rounded-full hover:bg-primary/90 transition-colors"
                  >
                    Sign Up
                  </Link>
                </div>
              )}
            </>
          )}
        </div>
      </nav>
    </motion.header>
  );
}


