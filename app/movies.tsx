"use client"

import { useEffect, useState } from "react"
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Platform,
  StatusBar,
  SafeAreaView,
} from "react-native"
import { useLocalSearchParams, useRouter } from "expo-router"
import { Ionicons } from "@expo/vector-icons"
import Colors from "@/constants/Colors"
import { Fonts, FontSizes } from "@/constants/Fonts"
import MovieCard from "@/components/movies/MovieCard"
import { type Movie, getTrendingMovies, getUpcomingMovies, getTopRatedMovies, getPopularMovies } from "@/api/tmdb"

// Calculate status bar height for safe area
const STATUSBAR_HEIGHT = Platform.OS === "ios" ? 44 : StatusBar.currentHeight || 0

export default function MoviesScreen() {
  const router = useRouter()
  const { type, showTwoColumns } = useLocalSearchParams<{ type: string; showTwoColumns: string }>()
  const [movies, setMovies] = useState<Movie[]>([])
  const [loading, setLoading] = useState(true)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [title, setTitle] = useState("")

  const fetchMovies = async (pageNum = 1, refresh = false) => {
    try {
      setLoadingMore(pageNum > 1)
      if (pageNum === 1) setLoading(true)

      let results: Movie[] = []
      let screenTitle = ""

      switch (type) {
        case "trending":
          results = await getTrendingMovies(pageNum)
          screenTitle = "Trending Movies"
          break
        case "upcoming":
          results = await getUpcomingMovies(pageNum)
          screenTitle = "Upcoming Movies"
          break
        case "top_rated":
          results = await getTopRatedMovies(pageNum)
          screenTitle = "Top Rated Movies"
          break
        default:
        //   results = await getPopularMovies(pageNum)
        //   screenTitle = "Popular Movies"
      }

      setTitle(screenTitle)

      if (results.length === 0) {
        setHasMore(false)
      } else {
        setMovies(refresh ? results : [...movies, ...results])
        setPage(pageNum)
      }
    } catch (error) {
      console.error("Error fetching movies:", error)
    } finally {
      setLoading(false)
      setLoadingMore(false)
    }
  }

  const handleLoadMore = () => {
    if (!loadingMore && hasMore) {
      fetchMovies(page + 1)
    }
  }

  const handleRefresh = () => {
    setHasMore(true)
    fetchMovies(1, true)
  }

  const handleMoviePress = (movieId: number) => {
    router.push(`/movie/${movieId}`)
  }

  useEffect(() => {
    fetchMovies()
  }, [type])

  const numColumns = showTwoColumns === "true" ? 2 : 3

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={[styles.container, { paddingTop: STATUSBAR_HEIGHT }]}>
        <View style={styles.header}>
          <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color={Colors.text.dark} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>{title}</Text>
          <View style={{ width: 40 }} />
        </View>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color={Colors.primary.dark} />
            <Text style={styles.loadingText}>Loading movies...</Text>
          </View>
        ) : (
          <FlatList
            data={movies}
            numColumns={numColumns}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[
                  styles.movieCard,
                  {
                    width: numColumns === 2 ? "48%" : "32%",
                  },
                ]}
                onPress={() => handleMoviePress(item.id)}
                activeOpacity={0.8}
              >
                <MovieCard
                  id={item.id}
                  title={item.title}
                  posterPath={item.poster_path}
                  size={numColumns === 2 ? "medium" : "small"}
                />
              </TouchableOpacity>
            )}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.moviesList}
            columnWrapperStyle={styles.columnWrapper}
            onEndReached={handleLoadMore}
            onEndReachedThreshold={0.5}
            refreshing={loading}
            onRefresh={handleRefresh}
            ListFooterComponent={
              loadingMore ? (
                <View style={styles.footerLoader}>
                  <ActivityIndicator size="small" color={Colors.primary.dark} />
                  <Text style={styles.footerText}>Loading more...</Text>
                </View>
              ) : null
            }
          />
        )}
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.background.dark,
  },
  container: {
    flex: 1,
    backgroundColor: Colors.background.dark,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.dark,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.card.dark,
  },
  headerTitle: {
    color: Colors.text.dark,
    fontSize: FontSizes.h4,
    fontFamily: Fonts.heading.bold,
    fontWeight: "700",
    letterSpacing: 0.2,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    color: Colors.text.dark,
    marginTop: 16,
    fontSize: 16,
    fontFamily: "Poppins-Medium",
  },
  moviesList: {
    padding: 16,
    paddingBottom: 80,
  },
  columnWrapper: {
    justifyContent: "space-between",
    marginBottom: 16,
  },
  movieCard: {
    marginBottom: 16,
  },
  footerLoader: {
    paddingVertical: 20,
    alignItems: "center",
  },
  footerText: {
    color: Colors.text.dark,
    marginTop: 8,
    fontSize: 14,
    fontFamily: "Poppins-Regular",
  },
})
