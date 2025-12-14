// api/tmdb.ts
// 
// IMPORTANT: Rating Information
// This app uses The Movie Database (TMDB) API for all movie data, including ratings.
// The ratings shown are TMDB community ratings (vote_average), NOT IMDB ratings.
// 
// Key differences:
// - TMDB ratings: Based on TMDB user community votes (0-10 scale)
// - IMDB ratings: Based on IMDB user votes (0-10 scale)
// - These ratings differ because they come from different user bases and algorithms
// 
// If you need actual IMDB ratings, you would need to:
// 1. Use OMDB API (requires registration and API key)
// 2. Use IMDB API directly (requires registration)
// 3. Get IMDB ID from TMDB and manually lookup on IMDB
//
// To use OMDB API for IMDB ratings in the future, register at omdbapi.com
// and add your key below. For now, we display TMDB ratings.
//

const API_KEY = "eb9bb99986c14230a5b2284e8bae0aa2"; // Replace with your actual API key
export const BASE_URL = "https://api.themoviedb.org/3";

// OMDB API Key for IMDB ratings (optional - requires registration at omdbapi.com)
// const OMDB_API_KEY = "your_omdb_api_key_here";
// const OMDB_BASE_URL = "https://www.omdbapi.com";

// Default fallback image URLs
export const DEFAULT_POSTER_URL = "https://via.placeholder.com/500x750.png?text=No+Poster";
export const DEFAULT_PROFILE_URL = "https://via.placeholder.com/185x278.png?text=No+Image";
export const DEFAULT_BACKDROP_URL = "https://via.placeholder.com/1280x720.png?text=No+Backdrop";

export const POSTER_SIZES = {
    small: "https://image.tmdb.org/t/p/w185",
    medium: "https://image.tmdb.org/t/p/w342",
    large: "https://image.tmdb.org/t/p/w500",
    original: "https://image.tmdb.org/t/p/original",
};

export const BACKDROP_SIZES = {
    small: "https://image.tmdb.org/t/p/w300",
    medium: "https://image.tmdb.org/t/p/w780",
    large: "https://image.tmdb.org/t/p/w1280",
    original: "https://image.tmdb.org/t/p/original",
};

export const PROFILE_SIZES = {
    small: "https://image.tmdb.org/t/p/w45",
    medium: "https://image.tmdb.org/t/p/w185",
    large: "https://image.tmdb.org/t/p/w300",
    original: "https://image.tmdb.org/t/p/original",
};

export interface Person {
    id: number;
    name: string;
    profile_path: string | null;
    biography: string;
    birthday: string | null;
    deathday: string | null;
    gender: number;
    known_for_department: string;
    place_of_birth: string | null;
    popularity: number;
}

export interface PersonMovieCredit {
    id: number;
    title: string;
    poster_path: string | null;
    character: string;
    vote_average: number;
    release_date: string;
}

export interface Movie {
    id: number;
    title: string;
    poster_path: string | null;
    backdrop_path: string | null;
    overview: string;
    release_date: string;
    vote_average: number;
    vote_count?: number;
    popularity?: number;
    genre_ids?: number[];
}

export interface MovieDetails extends Movie {
    genres: { id: number; name: string }[];
    runtime: number;
    tagline: string;
    status: string;
    budget: number;
    revenue: number;
    imdb_id?: string;
    imdb_rating?: number;
    production_companies?: {
        id: number;
        logo_path: string | null;
        name: string;
        origin_country: string;
    }[];
}

export interface Cast {
    id: number;
    name: string;
    character: string;
    profile_path: string | null;
    order?: number;
    known_for_department?: string;
    popularity?: number;
    gender?: number;
}

export interface Crew {
    id: number;
    name: string;
    job: string;
    department: string;
    profile_path: string | null;
}

export interface Credits {
    cast: Cast[];
    crew?: Crew[];
}

export interface MovieVideo {
    id: string;
    key: string;
    name: string;
    site: string;
    type: string;
    official: boolean;
    published_at?: string;
    size?: number;
}

export interface PersonDetails {
    id: number;
    name: string;
    gender: string;
    popularity: number;
    biography: string;
    birthday: string | null;
    deathday: string | null;
    place_of_birth: string | null;
    profile_path: string | null;
    known_for_department: string;
}

export interface PersonCredits {
    cast: PersonMovieCredit[];
}

export interface PersonImage {
    file_path: string;
    height: number;
    width: number;
    aspect_ratio: number;
    vote_average: number;
    vote_count: number;
}

export interface PersonImages {
    id: number;
    profiles: PersonImage[];
}

// Get trending movies with pagination
export const getTrendingMovies = async (page: number = 1): Promise<Movie[]> => {
    try {
        const response = await fetch(`${BASE_URL}/trending/movie/week?api_key=${API_KEY}&page=${page}`);
        const data = await response.json();
        return data.results;
    } catch (error) {
        console.error("Error fetching trending movies:", error);
        return [];
    }
};

// Get upcoming movies with pagination
export const getUpcomingMovies = async (page: number = 1): Promise<Movie[]> => {
    try {
        const response = await fetch(`${BASE_URL}/movie/upcoming?api_key=${API_KEY}&page=${page}`);
        const data = await response.json();
        return data.results;
    } catch (error) {
        console.error("Error fetching upcoming movies:", error);
        return [];
    }
};

// Get top rated movies with pagination
export const getTopRatedMovies = async (page: number = 1): Promise<Movie[]> => {
    try {
        const response = await fetch(`${BASE_URL}/movie/top_rated?api_key=${API_KEY}&page=${page}`);
        const data = await response.json();
        return data.results;
    } catch (error) {
        console.error("Error fetching top rated movies:", error);
        return [];
    }
};

// Get popular movies with pagination
export const getPopularMovies = async (page: number = 1): Promise<Movie[]> => {
    try {
        const response = await fetch(`${BASE_URL}/movie/popular?api_key=${API_KEY}&page=${page}`);
        const data = await response.json();
        return data.results;
    } catch (error) {
        console.error("Error fetching popular movies:", error);
        return [];
    }
};

// Get movie details
export const getMovieDetails = async (id: number): Promise<MovieDetails> => {
    try {
        const response = await fetch(`${BASE_URL}/movie/${id}?api_key=${API_KEY}&append_to_response=external_ids`);
        const data = await response.json();
        
        // If we have an IMDB ID, we could fetch IMDB rating here
        // For now, we'll store the IMDB ID in the response
        if (data.external_ids && data.external_ids.imdb_id) {
            data.imdb_id = data.external_ids.imdb_id;
            // Note: TMDB vote_average is their rating system (0-10)
            // IMDB ratings would need to be fetched from IMDB API separately
        }
        
        return data;
    } catch (error) {
        console.error("Error fetching movie details:", error);
        throw error;
    }
};

// Get movie credits
export const getMovieCredits = async (id: number): Promise<Credits> => {
    try {
        const response = await fetch(`${BASE_URL}/movie/${id}/credits?api_key=${API_KEY}`);
        return await response.json();
    } catch (error) {
        console.error("Error fetching movie credits:", error);
        throw error;
    }
};

// Get similar movies
export const getSimilarMovies = async (id: number): Promise<Movie[]> => {
    try {
        const response = await fetch(`${BASE_URL}/movie/${id}/similar?api_key=${API_KEY}`);
        const data = await response.json();
        return data.results;
    } catch (error) {
        console.error("Error fetching similar movies:", error);
        return [];
    }
};

// Get movie videos (trailers, teasers, etc.)
export const getMovieVideos = async (id: number): Promise<MovieVideo[]> => {
    try {
        const response = await fetch(`${BASE_URL}/movie/${id}/videos?api_key=${API_KEY}`);
        const data = await response.json();
        return data.results;
    } catch (error) {
        console.error("Error fetching movie videos:", error);
        return [];
    }
};

// Search movies
export const searchMovies = async (query: string): Promise<Movie[]> => {
    try {
        const response = await fetch(`${BASE_URL}/search/movie?api_key=${API_KEY}&query=${encodeURIComponent(query)}`);
        const data = await response.json();
        return data.results;
    } catch (error) {
        console.error("Error searching movies:", error);
        return [];
    }
};

// Get movies by genre with pagination
export const getMoviesByGenre = async (genreId: number, page: number = 1): Promise<{results: Movie[], total_pages: number}> => {
    try {
        const response = await fetch(`${BASE_URL}/discover/movie?api_key=${API_KEY}&with_genres=${genreId}&page=${page}`);
        const data = await response.json();
        return {
            results: data.results || [],
            total_pages: data.total_pages || 1
        };
    } catch (error) {
        console.error("Error fetching movies by genre:", error);
        return { results: [], total_pages: 1 };
    }
};

// Get person details
export const getPersonDetails = async (id: number): Promise<PersonDetails> => {
    try {
        const response = await fetch(`${BASE_URL}/person/${id}?api_key=${API_KEY}`);
        return await response.json();
    } catch (error) {
        console.error("Error fetching person details:", error);
        throw error;
    }
};

// Get person movie credits
export const getPersonMovieCredits = async (id: number): Promise<PersonCredits> => {
    try {
        const response = await fetch(`${BASE_URL}/person/${id}/movie_credits?api_key=${API_KEY}`);
        return await response.json();
    } catch (error) {
        console.error("Error fetching person movie credits:", error);
        throw error;
    }
};

// Get person images
export const getPersonImages = async (id: number): Promise<PersonImages> => {
    try {
        const response = await fetch(`${BASE_URL}/person/${id}/images?api_key=${API_KEY}`);
        return await response.json();
    } catch (error) {
        console.error("Error fetching person images:", error);
        return { id, profiles: [] };
    }
};

// Get movie recommendations
export const getMovieRecommendations = async (id: number): Promise<Movie[]> => {
    try {
        const response = await fetch(`${BASE_URL}/movie/${id}/recommendations?api_key=${API_KEY}`);
        const data = await response.json();
        return data.results;
    } catch (error) {
        console.error("Error fetching movie recommendations:", error);
        return [];
    }
};

// Get movie reviews
export const getMovieReviews = async (id: number): Promise<any[]> => {
    try {
        const response = await fetch(`${BASE_URL}/movie/${id}/reviews?api_key=${API_KEY}`);
        const data = await response.json();
        return data.results;
    } catch (error) {
        console.error("Error fetching movie reviews:", error);
        return [];
    }
};

// Utility function to get TMDB rating
// Note: TMDB ratings are from the TMDB community and differ from IMDB ratings
// Both use 0-10 scale but have different user bases and rating algorithms
export const getTMDBRating = (voteAverage: number): number => {
    return Math.round(voteAverage * 10) / 10; // Round to 1 decimal place
};

// Helper to display rating with source indicator
export const formatRatingWithSource = (tmdbRating: number): string => {
    return `${tmdbRating.toFixed(1)}/10 (TMDB)`;
};

// Helper to get rating for display (without source)
export const getDisplayRating = (voteAverage: number): string => {
    return voteAverage.toFixed(1);
};
