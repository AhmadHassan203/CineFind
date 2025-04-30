import AsyncStorage from "@react-native-async-storage/async-storage"
import type { Movie } from "@/api/tmdb"

const WATCHLIST_KEY = "movie_app_watchlist"

// Interface for movie with date added
interface MovieWithDate extends Movie {
  dateAdded?: number
}

// Get watchlist
export const getWatchlist = async (): Promise<Movie[]> => {
  try {
    const watchlistJson = await AsyncStorage.getItem(WATCHLIST_KEY)
    if (watchlistJson) {
      const watchlist = JSON.parse(watchlistJson)
      return watchlist
    }
    return []
  } catch (error) {
    console.error("Error getting watchlist:", error)
    return []
  }
}

// Get watchlist with dates
export const getWatchlistWithDates = async (): Promise<MovieWithDate[]> => {
  try {
    const watchlistJson = await AsyncStorage.getItem(WATCHLIST_KEY)
    if (watchlistJson) {
      const watchlist = JSON.parse(watchlistJson)
      return watchlist
    }
    return []
  } catch (error) {
    console.error("Error getting watchlist:", error)
    return []
  }
}

// Toggle movie in watchlist
export const toggleWatchlist = async (movie: Movie): Promise<boolean> => {
  try {
    const watchlist = await getWatchlist()
    const index = watchlist.findIndex((m) => m.id === movie.id)

    if (index === -1) {
      // Add movie with current timestamp
      const movieWithDate = {
        ...movie,
        dateAdded: Date.now(),
      }
      watchlist.push(movieWithDate)
      await AsyncStorage.setItem(WATCHLIST_KEY, JSON.stringify(watchlist))
      return true
    } else {
      // Remove movie
      watchlist.splice(index, 1)
      await AsyncStorage.setItem(WATCHLIST_KEY, JSON.stringify(watchlist))
      return false
    }
  } catch (error) {
    console.error("Error toggling watchlist:", error)
    return false
  }
}

// Check if movie is in watchlist
export const getWatchlistStatus = async (movieId: number): Promise<boolean> => {
  try {
    const watchlist = await getWatchlist()
    return watchlist.some((movie) => movie.id === movieId)
  } catch (error) {
    console.error("Error checking watchlist status:", error)
    return false
  }
}

// Clear watchlist
export const clearWatchlist = async (): Promise<void> => {
  try {
    await AsyncStorage.setItem(WATCHLIST_KEY, JSON.stringify([]))
  } catch (error) {
    console.error("Error clearing watchlist:", error)
  }
}
