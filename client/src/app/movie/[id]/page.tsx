import { getMovieDetails, getImageUrl, getMovieWatchProviders } from '@/lib/tmdb';
import CinematicBackground from '@/components/CinematicBackground';
import { MovieInteractionsProvider, LikeDislikeButtons, ReviewSection } from '@/components/MovieInteractions';
import MovieUserActions from '@/components/MovieUserActions';
import { Star, Clock, Calendar, AlertCircle, ArrowLeft, Tv } from 'lucide-react';
import Link from 'next/link';

export default async function MovieDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = await params;
  const [movie, watchProviders] = await Promise.all([
    getMovieDetails(resolvedParams.id),
    getMovieWatchProviders(resolvedParams.id, 'IN'),
  ]);

  if (!movie) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center px-6 py-20 gap-6">
        <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center">
          <AlertCircle className="w-8 h-8 text-red-400" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-white mb-2">Couldn't Load This Movie</h2>
          <p className="text-white/60 max-w-md">
            We had trouble connecting to the movie database. This is usually a temporary network issue. Please try again.
          </p>
        </div>
        <div className="flex gap-3">
          <Link href="/" className="flex items-center gap-2 px-6 py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white text-sm font-medium transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Go Back Home
          </Link>
          <Link href={`/movie/${resolvedParams.id}`} className="px-6 py-2.5 rounded-full bg-primary hover:bg-primary/90 text-white text-sm font-medium transition-colors">
            Try Again
          </Link>
        </div>
      </div>
    );
  }

  const backdropUrl = getImageUrl(movie.backdrop_path);
  // Find a YouTube trailer
  const trailer = movie.videos?.results?.find(v => v.site === 'YouTube' && v.type === 'Trailer');

  return (
    <MovieInteractionsProvider movieId={resolvedParams.id}>
      <div className="relative min-h-screen bg-background pb-20">
        <CinematicBackground imageUrl={getImageUrl(movie.backdrop_path, 'original')} />

        <div className="max-w-screen-2xl mx-auto w-full pt-[20vh] relative z-10">
          {/* Main Content Grid */}
          <div className="mt-8 px-8 xl:px-16 grid grid-cols-1 lg:grid-cols-[280px_1fr_260px] gap-8 xl:gap-12 relative z-10">
            
            {/* Poster Column */}
            <div className="hidden lg:block">
              <div className="sticky top-24 rounded-xl overflow-hidden shadow-2xl shadow-black/50 border border-white/10 aspect-[2/3]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img 
                  src={getImageUrl(movie.poster_path, 'w500')} 
                  alt={movie.title}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Details Column */}
            <div className="space-y-6 lg:pr-12">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-white tracking-tight drop-shadow-lg">
                {movie.title}
              </h1>
              
              <div className="flex flex-wrap items-center gap-4 text-sm font-medium">
                <div className="flex items-center gap-1.5 text-primary bg-primary/10 px-3 py-1.5 rounded-full">
                  <Star className="w-4 h-4 fill-primary" />
                  <span>{movie.vote_average.toFixed(1)}</span>
                </div>
                {movie.release_date && (
                  <div className="flex items-center gap-1.5 text-white/70">
                    <Calendar className="w-4 h-4" />
                    <span>{movie.release_date.split('-')[0]}</span>
                  </div>
                )}
                {movie.runtime && movie.runtime > 0 && (
                  <div className="flex items-center gap-1.5 text-white/70">
                    <Clock className="w-4 h-4" />
                    <span>{movie.runtime} min</span>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-2 pt-2">
                {movie.genres?.map(g => (
                  <span key={g.id} className="px-3 py-1 rounded-full bg-white/10 text-white/80 text-xs font-semibold backdrop-blur-sm border border-white/5">
                    {g.name}
                  </span>
                ))}
              </div>

              <div className="pt-4">
                <h3 className="text-lg font-semibold text-white/90 mb-2">Overview</h3>
                <p className="text-white/80 leading-relaxed text-lg">{movie.overview}</p>
              </div>

              {/* User Actions (Favorite & Watchlist) */}
              <div className="pt-2">
                <MovieUserActions movieId={resolvedParams.id} />
              </div>

              {/* Like / Dislike buttons */}
              <div className="pt-2">
                <LikeDislikeButtons />
              </div>
            </div>

            {/* Top Cast & Streaming Sidebar */}
            <div className="space-y-8 lg:pl-4 lg:border-l border-white/10">
              {/* Top Cast */}
              {movie.credits?.cast && movie.credits.cast.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-white/90">Top Cast</h3>
                  <div className="flex flex-row lg:flex-col gap-3 overflow-x-auto hide-scrollbar pb-4 lg:pb-0">
                    {movie.credits.cast.slice(0, 8).map(actor => (
                      <div key={actor.id} className="flex items-center gap-3 shrink-0 bg-white/5 p-2 pr-4 rounded-full border border-white/5 hover:bg-white/10 transition-colors">
                        {actor.profile_path ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img 
                            src={getImageUrl(actor.profile_path, 'w500')} 
                            alt={actor.name} 
                            className="w-10 h-10 rounded-full object-cover bg-white/10"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-[10px] text-white/30 text-center leading-tight">No<br/>Img</div>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-white leading-tight truncate">{actor.name}</p>
                          <p className="text-xs text-white/50 leading-tight truncate">{actor.character}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Streaming Platforms */}
              {watchProviders.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-white/90 flex items-center gap-2">
                    <Tv className="w-4 h-4 text-amber-400" />
                    Where to Watch
                  </h3>
                  <div className="flex flex-row lg:flex-col gap-3 overflow-x-auto hide-scrollbar pb-4 lg:pb-0">
                    {watchProviders.map(provider => (
                      <div key={provider.provider_id} className="flex items-center gap-3 shrink-0 bg-white/5 p-2 pr-4 rounded-full border border-white/5 hover:bg-white/10 transition-colors">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={getImageUrl(provider.logo_path, 'w500')}
                          alt={provider.provider_name}
                          className="w-10 h-10 rounded-full object-cover bg-white/10"
                        />
                        <span className="text-sm font-medium text-white/80 truncate">{provider.provider_name}</span>
                      </div>
                    ))}
                  </div>
                  <p className="text-[10px] text-white/30 mt-1">Data provided by JustWatch</p>
                </div>
              )}

              {/* BookMyShow - In Theaters */}
              {(() => {
                const releaseDate = movie.release_date ? new Date(movie.release_date) : null;
                const now = new Date();
                const daysSinceRelease = releaseDate ? Math.floor((now.getTime() - releaseDate.getTime()) / (1000 * 60 * 60 * 24)) : 999;
                const isInTheaters = movie.status === 'Released' && daysSinceRelease >= 0 && daysSinceRelease <= 60;
                
                if (!isInTheaters) return null;
                
                const bmsUrl = `https://in.bookmyshow.com/explore/movies-${encodeURIComponent(movie.title.toLowerCase().replace(/[^a-z0-9]+/g, '-'))}`;
                
                return (
                  <div className="space-y-3">
                    <h3 className="text-lg font-semibold text-white/90 flex items-center gap-2">
                      🎬 In Theaters Now
                    </h3>
                    <a
                      href={bmsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 bg-gradient-to-r from-red-600/20 to-red-500/10 p-3 pr-4 rounded-xl border border-red-500/20 hover:border-red-500/40 hover:from-red-600/30 hover:to-red-500/20 transition-all group"
                    >
                      <div className="w-10 h-10 rounded-lg bg-red-500 flex items-center justify-center text-white font-black text-xs shrink-0">
                        BMS
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-white group-hover:text-red-300 transition-colors">Book on BookMyShow</p>
                        <p className="text-[11px] text-white/40">Get tickets for this movie</p>
                      </div>
                      <ArrowLeft className="w-4 h-4 text-white/40 rotate-180 group-hover:translate-x-1 transition-transform" />
                    </a>
                  </div>
                );
              })()}
            </div>
          </div>

          {/* Trailer Section */}
          {trailer && (
            <div className="mt-12 px-8 xl:px-16 space-y-4">
              <h3 className="text-2xl font-bold text-white text-center">Official Trailer</h3>
              <div className="aspect-[21/9] w-full max-w-5xl mx-auto rounded-2xl overflow-hidden border border-white/10 shadow-2xl bg-black">
                <iframe 
                  src={`https://www.youtube.com/embed/${trailer.key}`} 
                  title={`${movie.title} Trailer`}
                  className="w-full h-full"
                  allowFullScreen
                ></iframe>
              </div>
            </div>
          )}

          {/* Review Section (Below Trailer) */}
          <div className="mt-16 px-8 xl:px-16">
            <ReviewSection />
          </div>

        </div>
      </div>
    </MovieInteractionsProvider>
  );
}
