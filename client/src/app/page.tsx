import CinematicBackground from "@/components/CinematicBackground";
import ReviewCard from "@/components/ReviewCard";
import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";
import { getPopularMovies, getImageUrl } from "@/lib/tmdb";

export default async function Home() {
  const popularMovies = await getPopularMovies();
  const featuredMovie = popularMovies[0];
  const featuredBg = featuredMovie ? getImageUrl(featuredMovie.backdrop_path) : undefined;

  return (
    <>
      {/* Highly Optimized Jade & Gold Background */}
      <div 
        className="fixed inset-0 z-[-1] overflow-hidden bg-background pointer-events-none"
        style={{
          backgroundImage: `
            radial-gradient(circle at 10% 10%, rgba(16, 185, 129, 0.1) 0%, transparent 40%),
            radial-gradient(circle at 90% 40%, rgba(245, 158, 11, 0.05) 0%, transparent 40%),
            radial-gradient(circle at 30% 90%, rgba(16, 185, 129, 0.15) 0%, transparent 50%)
          `
        }}
      >
        <div className="absolute inset-0 bg-black/20"></div>
      </div>
      
      <div className="flex-1 flex flex-col items-center justify-center text-center max-w-3xl mx-auto py-20 gap-8">
        <div className="space-y-4">
          <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-white drop-shadow-2xl">
            Find the perfect <br/>
            <span className="text-gradient">Movie Night.</span>
          </h1>
          <p className="text-lg text-white/80 max-w-xl mx-auto leading-relaxed drop-shadow-md">
            Sync up with your partner, swipe on movies together in real-time, and let our algorithm find the perfect intersection of your vibes.
          </p>
        </div>

        <div className="flex gap-4">
          <Link 
            href="/match"
            className="bg-primary text-white px-8 py-4 rounded-full font-semibold hover:bg-primary/90 hover:scale-105 active:scale-95 transition-all shadow-[0_0_40px_-10px_rgba(16,185,129,0.5)] flex items-center gap-2"
          >
            Start Matching <ArrowRight className="w-5 h-5" />
          </Link>
          <Link 
            href="/explore"
            className="glass px-8 py-4 rounded-full font-semibold text-white hover:bg-white/10 hover:scale-105 active:scale-95 transition-all"
          >
            Explore Movies
          </Link>
        </div>
      </div>

      <div className="mt-10 px-8 xl:px-16">
        <h3 className="text-xl font-semibold mb-6 text-white/90 flex items-center gap-2">
          Trending Now
        </h3>
        <div className="flex gap-4 overflow-x-auto pb-6 snap-x snap-mandatory hide-scrollbar">
          {popularMovies.map((movie) => (
            <Link key={movie.id} href={`/movie/${movie.id}`} className="min-w-[160px] md:min-w-[200px] lg:min-w-[220px] snap-start group relative cursor-pointer block shrink-0">
              <div className="aspect-[2/3] rounded-xl overflow-hidden shadow-2xl transition-transform duration-500 group-hover:scale-105 group-hover:-translate-y-2 relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img 
                  src={getImageUrl(movie.poster_path, 'w500')} 
                  alt={movie.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                  <h4 className="text-white font-bold text-sm leading-tight">{movie.title}</h4>
                  <div className="flex items-center gap-1 mt-1 text-primary">
                    <Star className="w-3.5 h-3.5 fill-primary" />
                    <span className="text-xs font-medium text-white">{movie.vote_average.toFixed(1)}</span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      <div className="mt-20 px-8 xl:px-16">
        <h3 className="text-xl font-semibold mb-6 text-white/80">Community Reviews</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <ReviewCard 
            author="Alex J."
            rating={5}
            content="Absolutely mind-blowing visuals. The third act is incredible."
            isSpoiler={false}
            vibeTags={["VisualSpectacle", "ActionPacked"]}
          />
          <ReviewCard 
            author="Sam M."
            rating={4}
            content="I didn't expect the main character to die at the end! What a twist."
            isSpoiler={true}
            vibeTags={["PlotTwist", "Emotional"]}
          />
          <ReviewCard 
            author="Jordan T."
            rating={2}
            content="A bit too slow for my taste, but the cinematography was nice."
            isSpoiler={false}
            vibeTags={["SlowBurn", "Cinematic"]}
          />
        </div>
      </div>
    </>
  );
}
