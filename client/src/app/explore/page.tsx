import { getGenres, getMoviesByGenre, getImageUrl } from '@/lib/tmdb';
import Link from 'next/link';
import { Star } from 'lucide-react';
import LanguageFilter from '@/components/LanguageFilter';

export const revalidate = 3600; // revalidate every hour

export default async function ExplorePage({
  searchParams,
}: {
  searchParams: Promise<{ genre?: string; lang?: string; page?: string }>;
}) {
  const genres = await getGenres();
  
  const resolvedParams = await searchParams;
  const activeGenreId = resolvedParams.genre || (genres[0]?.id.toString() ?? '28');
  const activeLanguage = resolvedParams.lang || '';
  const activePage = parseInt(resolvedParams.page || '1', 10);
  
  const movies = await getMoviesByGenre(activeGenreId, activeLanguage, activePage);
  const activeGenreName = genres.find(g => g.id.toString() === activeGenreId)?.name || 'Movies';

  const getPaginationUrl = (newPage: number) => {
    const params = new URLSearchParams();
    if (activeGenreId) params.set('genre', activeGenreId);
    if (activeLanguage) params.set('lang', activeLanguage);
    if (newPage > 1) params.set('page', newPage.toString());
    return `/explore?${params.toString()}`;
  };

  return (
    <div className="py-12 max-w-7xl mx-auto px-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
        <h1 className="text-4xl font-bold text-white">
          Explore <span className="text-gradient">{activeGenreName}</span>
        </h1>
        
        {/* Language Filter */}
        <div className="flex items-center gap-3">
          <label className="text-white/60 text-sm font-medium">Language:</label>
          <LanguageFilter initialLanguage={activeLanguage} />
        </div>
      </div>

      {/* Genre Filter Pills */}
      <div className="flex flex-wrap gap-3 mb-12">
        {genres.map((genre) => {
          const isActive = genre.id.toString() === activeGenreId;
          const query = activeLanguage ? `?genre=${genre.id}&lang=${activeLanguage}` : `?genre=${genre.id}`;
          return (
            <Link
              key={genre.id}
              href={`/explore${query}`}
              className={`px-5 py-2 rounded-full text-sm font-medium transition-all ${
                isActive
                  ? 'bg-primary text-white shadow-lg shadow-primary/20'
                  : 'bg-white/5 text-white/70 hover:bg-white/10 hover:text-white border border-white/5'
              }`}
            >
              {genre.name}
            </Link>
          );
        })}
      </div>

      {/* Movie Grid */}
      {movies.length === 0 ? (
        <div className="text-center py-20 text-white/50">
          <p>No movies found for this genre.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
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
                  
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                    <h4 className="text-white font-bold text-sm leading-tight mb-1">{movie.title}</h4>
                    <div className="flex items-center justify-between">
                      <p className="text-white/60 text-xs">
                        {movie.release_date?.split('-')[0]}
                      </p>
                      <div className="flex items-center gap-1 text-primary">
                        <Star className="w-3 h-3 fill-primary" />
                        <span className="text-xs font-medium text-white">{movie.vote_average.toFixed(1)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* Pagination Controls */}
          <div className="flex items-center justify-center gap-4 mt-16">
            {activePage > 1 ? (
              <Link
                href={getPaginationUrl(activePage - 1)}
                className="px-6 py-2 rounded-full border border-white/10 bg-white/5 text-white hover:bg-white/10 transition-colors"
              >
                Previous
              </Link>
            ) : (
              <div className="px-6 py-2 rounded-full border border-white/5 bg-white/5 text-white/30 cursor-not-allowed">
                Previous
              </div>
            )}

            <span className="text-white/60 text-sm">Page {activePage}</span>

            <Link
              href={getPaginationUrl(activePage + 1)}
              className="px-6 py-2 rounded-full border border-white/10 bg-white/5 text-white hover:bg-white/10 transition-colors"
            >
              Next
            </Link>
          </div>
        </>
      )}
    </div>
  );
}
