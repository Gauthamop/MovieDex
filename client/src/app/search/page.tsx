import { searchMovies, getImageUrl } from '@/lib/tmdb';
import Link from 'next/link';
import { Star } from 'lucide-react';

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const resolvedParams = await searchParams;
  const query = resolvedParams.q || '';
  const movies = query ? await searchMovies(query) : [];

  return (
    <div className="py-12">
      <h1 className="text-3xl font-bold text-white mb-8">
        {query ? `Search results for "${query}"` : 'Search Movies'}
      </h1>

      {movies.length === 0 && query ? (
        <p className="text-white/60 text-lg">No movies found matching your search.</p>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
          {movies.map((movie) => (
            <Link key={movie.id} href={`/movie/${movie.id}`} className="group relative block cursor-pointer">
              <div className="aspect-[2/3] rounded-xl overflow-hidden bg-white/5 border border-white/10 relative transition-transform duration-300 group-hover:-translate-y-2 group-hover:shadow-xl group-hover:shadow-primary/20">
                {movie.poster_path ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={getImageUrl(movie.poster_path, 'w500')}
                    alt={movie.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-white/40 text-center p-4">
                    No Poster
                  </div>
                )}
                
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-3">
                  <h4 className="text-white font-bold text-sm leading-tight">{movie.title}</h4>
                  <div className="flex items-center gap-1 mt-1 text-primary">
                    <Star className="w-3 h-3 fill-primary" />
                    <span className="text-xs font-medium text-white">{movie.vote_average.toFixed(1)}</span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
