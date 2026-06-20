const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/original';

export interface Movie {
  id: number;
  title: string;
  overview: string;
  poster_path: string;
  backdrop_path: string;
  vote_average: number;
  release_date: string;
  genre_ids: number[];
}

export async function getPopularMovies(): Promise<Movie[]> {
  const apiKey = process.env.NEXT_PUBLIC_TMDB_API_KEY;
  
  if (!apiKey) {
    console.warn('TMDB API Key is missing. Using fallback mock data.');
    return [
      {
        id: 1,
        title: "Dune: Part Two",
        overview: "Paul Atreides unites with Chani and the Fremen while on a warpath of revenge against the conspirators who destroyed his family.",
        poster_path: "/1pdfLvkbY9ohJlCjQH2JGjjcNsV.jpg", // Real TMDB path
        backdrop_path: "/8rpDcsfLJypbO6vtec0oUuWS4eT.jpg",
        vote_average: 8.3,
        release_date: "2024-02-27",
        genre_ids: [878, 12]
      },
      {
        id: 2,
        title: "Spider-Man: Across the Spider-Verse",
        overview: "Miles Morales catapults across the Multiverse, where he encounters a team of Spider-People charged with protecting its very existence.",
        poster_path: "/8Vt6mWEReuy4Of61Lnj5Xj704m8.jpg",
        backdrop_path: "/4HodYYKEIsGOdinkGi2Ucz6X9i0.jpg",
        vote_average: 8.4,
        release_date: "2023-05-31",
        genre_ids: [16, 28, 12]
      },
      {
        id: 3,
        title: "Oppenheimer",
        overview: "The story of J. Robert Oppenheimer's role in the development of the atomic bomb during World War II.",
        poster_path: "/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg",
        backdrop_path: "/fm6KqXn3olA2vvfItI1pPof1GZb.jpg",
        vote_average: 8.1,
        release_date: "2023-07-19",
        genre_ids: [18, 36]
      }
    ];
  }

  let attempts = 0;
  while (attempts < 3) {
    try {
      // 5 second timeout to prevent hanging the page forever
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 5000);

      const response = await fetch(`${TMDB_BASE_URL}/movie/popular?api_key=${apiKey}&language=en-US&page=1`, {
        next: { revalidate: 3600 }, // Cache for 1 hour
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`Failed to fetch movies from TMDB: ${response.status}`);
      }

      const data = await response.json();
      return data.results;
    } catch (error) {
      attempts++;
      console.error(`TMDB Popular Movies Error (attempt ${attempts}/3):`, error);
      if (attempts >= 3) {
        // Return fallback if all attempts fail so the page doesn't crash completely
        return [];
      }
      await new Promise(r => setTimeout(r, 500));
    }
  }
  
  return [];
}

export function getImageUrl(path: string | null, size: 'original' | 'w500' = 'original') {
  if (!path) return '';
  return `https://image.tmdb.org/t/p/${size}${path}`;
}

export async function searchMovies(query: string): Promise<Movie[]> {
  const apiKey = process.env.NEXT_PUBLIC_TMDB_API_KEY;
  if (!apiKey) return [];

  try {
    const response = await fetch(`${TMDB_BASE_URL}/search/movie?api_key=${apiKey}&query=${encodeURIComponent(query)}&language=en-US&page=1`);
    if (!response.ok) throw new Error('Failed to search movies');
    const data = await response.json();
    return data.results;
  } catch (error) {
    console.error('TMDB Search Error:', error);
    return [];
  }
}

export interface Video {
  key: string;
  site: string;
  type: string;
}

export interface CastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
}

export interface MovieDetails extends Movie {
  videos: {
    results: Video[];
  };
  credits: {
    cast: CastMember[];
  };
  genres: { id: number; name: string }[];
  runtime: number;
  status: string; // "Released", "Post Production", etc.
}

export async function getMovieDetails(id: string): Promise<MovieDetails | null> {
  // Try both server-side and public env var
  const apiKey = process.env.TMDB_API_KEY || process.env.NEXT_PUBLIC_TMDB_API_KEY;
  if (!apiKey) {
    // Fallback if no key (for initial UI dev)
    return {
      id: Number(id),
      title: "Placeholder Movie",
      overview: "Please add your TMDB API key to see real details.",
      poster_path: "",
      backdrop_path: "",
      vote_average: 0,
      release_date: "2024-01-01",
      genre_ids: [],
      genres: [{ id: 1, name: "Action" }],
      runtime: 120,
      status: "Released",
      videos: { results: [] },
      credits: { cast: [] }
    };
  }

  const MAX_ATTEMPTS = 5;
  let attempts = 0;
  while (attempts < MAX_ATTEMPTS) {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10s timeout

      const response = await fetch(
        `${TMDB_BASE_URL}/movie/${id}?api_key=${apiKey}&append_to_response=videos,credits&language=en-US`,
        { cache: 'no-store', signal: controller.signal }
      );
      clearTimeout(timeoutId);

      if (!response.ok) return null;
      return await response.json();
    } catch (error) {
      attempts++;
      console.error(`TMDB Detail Error for ${id} (attempt ${attempts}/${MAX_ATTEMPTS}):`, error);
      if (attempts >= MAX_ATTEMPTS) return null;
      // Exponential backoff: 1s, 2s, 3s, 4s
      await new Promise(r => setTimeout(r, attempts * 1000));
    }
  }
  return null;
}

export interface Genre {
  id: number;
  name: string;
}

export async function getGenres(): Promise<Genre[]> {
  const apiKey = process.env.TMDB_API_KEY || process.env.NEXT_PUBLIC_TMDB_API_KEY;
  if (!apiKey) return [];
  
  try {
    const response = await fetch(`${TMDB_BASE_URL}/genre/movie/list?api_key=${apiKey}&language=en-US`);
    if (!response.ok) return [];
    const data = await response.json();
    return data.genres || [];
  } catch (error) {
    console.error('TMDB Genres Error:', error);
    return [];
  }
}

export async function getMoviesByGenre(genreId: string, language?: string, page: number = 1): Promise<Movie[]> {
  const apiKey = process.env.TMDB_API_KEY || process.env.NEXT_PUBLIC_TMDB_API_KEY;
  if (!apiKey) return [];

  try {
    let url = `${TMDB_BASE_URL}/discover/movie?api_key=${apiKey}&with_genres=${genreId}&sort_by=popularity.desc&page=${page}`;
    if (language) {
      url += `&with_original_language=${language}`;
    } else {
      url += `&language=en-US`;
    }
    const response = await fetch(url);
    if (!response.ok) return [];
    const data = await response.json();
    return data.results || [];
  } catch (error) {
    console.error(`TMDB Discover Error for genre ${genreId}:`, error);
    return [];
  }
}

export interface WatchProvider {
  provider_id: number;
  provider_name: string;
  logo_path: string;
}

export async function getMovieWatchProviders(movieId: string | number, countryCode: string = 'US'): Promise<WatchProvider[]> {
  const apiKey = process.env.TMDB_API_KEY || process.env.NEXT_PUBLIC_TMDB_API_KEY;
  if (!apiKey) return [];

  try {
    const response = await fetch(`${TMDB_BASE_URL}/movie/${movieId}/watch/providers?api_key=${apiKey}`);
    if (!response.ok) return [];
    const data = await response.json();
    const countryData = data.results[countryCode];
    
    if (!countryData) {
      console.log(`[WatchProviders] No data for country ${countryCode} for movie ${movieId}`);
      return [];
    }
    
    // Combine all provider types: streaming, free, ads, rent, and buy
    const providers = [
      ...(countryData.flatrate || []),
      ...(countryData.free || []),
      ...(countryData.ads || []),
      ...(countryData.rent || []),
      ...(countryData.buy || []),
    ];
    
    // Filter duplicates based on provider_id
    const uniqueProviders = Array.from(new Map(providers.map(item => [item.provider_id, item])).values());
    
    console.log(`[WatchProviders] Found ${uniqueProviders.length} providers for movie ${movieId} in ${countryCode}`);
    return uniqueProviders as WatchProvider[];
  } catch (error) {
    console.error(`TMDB Watch Providers Error for ${movieId}:`, error);
    return [];
  }
}
