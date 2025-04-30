// hooks/useMovieData.ts
import { useEffect, useState } from 'react';
import { 
  getTrendingMovies, 
  getPopularMovies, 
  getTopRatedMovies, 
  getUpcomingMovies 
} from '@/api/tmdb';
import { Movie } from '@/api/tmdb';

export function useMovieData() {
  const [trendingMovies, setTrendingMovies] = useState<Movie[]>([]);
  const [popularMovies, setPopularMovies] = useState<Movie[]>([]);
  // ... other states ...

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [trending, popular, topRated, upcoming] = await Promise.all([
          getTrendingMovies(),
          getPopularMovies(),
          getTopRatedMovies(),
          getUpcomingMovies()
        ]);
        setTrendingMovies(trending);
        setPopularMovies(popular);
        // ... set other states ...
      } catch (error) {
        console.error('Error fetching movies:', error);
      }
    };

    fetchData();
  }, []);

  return { trendingMovies, popularMovies /*, ... */ };
}