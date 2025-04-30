import AsyncStorage from '@react-native-async-storage/async-storage';
import { Movie } from '@/api/tmdb';

const FAVORITES_KEY = '@favorites';

export const getFavorites = async (): Promise<Movie[]> => {
  try {
    const jsonValue = await AsyncStorage.getItem(FAVORITES_KEY);
    return jsonValue ? JSON.parse(jsonValue) : [];
  } catch (e) {
    console.error('Error getting favorites:', e);
    return [];
  }
};

export const toggleFavorite = async (movie: Movie): Promise<void> => {
  try {
    const favorites = await getFavorites();
    const existingIndex = favorites.findIndex(fav => fav.id === movie.id);
    
    if (existingIndex >= 0) {
      favorites.splice(existingIndex, 1);
    } else {
      favorites.push(movie);
    }

    await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  } catch (e) {
    console.error('Error toggling favorite:', e);
  }
};

export const getFavoriteStatus = async (movieId: number): Promise<boolean> => {
  const favorites = await getFavorites();
  return favorites.some(fav => fav.id === movieId);
};