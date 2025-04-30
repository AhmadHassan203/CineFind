// api/tmdb.ts
const API_KEY = "eb9bb99986c14230a5b2284e8bae0aa2"; // Replace with your actual API key
export const BASE_URL = "https://api.themoviedb.org/3";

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

// Get trending movies
export const getTrendingMovies = async (): Promise<Movie[]> => {
    try {
        const response = await fetch(`${BASE_URL}/trending/movie/week?api_key=${API_KEY}`);
        const data = await response.json();
        return data.results;
    } catch (error) {
        console.error("Error fetching trending movies:", error);
        return [];
    }
};

// Get upcoming movies
export const getUpcomingMovies = async (): Promise<Movie[]> => {
    try {
        const response = await fetch(`${BASE_URL}/movie/upcoming?api_key=${API_KEY}`);
        const data = await response.json();
        return data.results;
    } catch (error) {
        console.error("Error fetching upcoming movies:", error);
        return [];
    }
};

// Get top rated movies
export const getTopRatedMovies = async (): Promise<Movie[]> => {
    try {
        const response = await fetch(`${BASE_URL}/movie/top_rated?api_key=${API_KEY}`);
        const data = await response.json();
        return data.results;
    } catch (error) {
        console.error("Error fetching top rated movies:", error);
        return [];
    }
};

// Get popular movies
export const getPopularMovies = async (): Promise<Movie[]> => {
    try {
        const response = await fetch(`${BASE_URL}/movie/popular?api_key=${API_KEY}`);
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
        const response = await fetch(`${BASE_URL}/movie/${id}?api_key=${API_KEY}`);
        return await response.json();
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
