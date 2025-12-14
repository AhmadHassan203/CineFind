"use client"

import React from "react"
import { useEffect, useState, useRef } from "react"
import {
  View,
  Text,
  TouchableOpacity,
  Animated,
  Dimensions,
  FlatList,
  TextInput,
  StyleSheet,
  ActivityIndicator,
  Platform,
  StatusBar,
  SafeAreaView,
} from "react-native"
import "react-native-reanimated" // Ensure this is here

import { useRouter, useLocalSearchParams, useNavigation } from "expo-router"
import {
  type Movie,
  getTrendingMovies,
  getUpcomingMovies,
  searchMovies,
  getTopRatedMovies,
  getMoviesByGenre,
} from "@/api/tmdb"
import HeroSlider from "@/components/movies/HeroSlider"
import MovieCard from "@/components/movies/MovieCard"
import Loading from "@/components/UI/Loading"
import FloatingHomeButton from "@/components/UI/FloatingHomeButton"
import GenreScroll from "@/components/movies/GenreSection"
import Colors from "@/constants/Colors"
import { Fonts, FontSizes, LineHeights } from "@/constants/Fonts"
import { Ionicons } from "@expo/vector-icons"

const { width } = Dimensions.get("window")
// Calculate status bar height for safe area
const STATUSBAR_HEIGHT = Platform.OS === "ios" ? 44 : StatusBar.currentHeight || 0

export default function HomeScreen() {
  const router = useRouter()
  const navigation = useNavigation()
  const [trendingMovies, setTrendingMovies] = useState<Movie[]>([])
  const [upcomingMovies, setUpcomingMovies] = useState<Movie[]>([])
  const [topRatedMovies, setTopRatedMovies] = useState<Movie[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [isSearching, setIsSearching] = useState(false)
  const [searchResults, setSearchResults] = useState<Movie[]>([])
  const [genreMovies, setGenreMovies] = useState<Movie[]>([])
  const [selectedGenre, setSelectedGenre] = useState<string>("")
  const [selectedGenreId, setSelectedGenreId] = useState<number | undefined>(undefined)
  const [genreLoading, setGenreLoading] = useState(false)
  const searchBarWidth = useRef(new Animated.Value(40)).current

  // Check for reset parameter from tab navigation
  const { reset } = useLocalSearchParams()

  // Hide bottom tab bar when in genre section
  useEffect(() => {
    if (selectedGenre) {
      // Hide the tab bar when in genre section
      navigation.setOptions({
        tabBarStyle: { display: "none" },
      })
    } else {
      // Show the tab bar when not in genre section
      navigation.setOptions({
        tabBarStyle: {
          backgroundColor: Colors.background.dark,
          borderTopWidth: 0.5,
          borderTopColor: Colors.border.dark,
          height: 60,
          display: "flex",
        },
      })
    }
  }, [selectedGenre, navigation])

  useEffect(() => {
    if (reset === "true") {
      // Reset all state variables when coming from tab navigation
      setSelectedGenre("")
      setSelectedGenreId(undefined)
      setGenreMovies([])
      setIsSearching(false)
      setSearchQuery("")
      setSearchResults([])
      setCurrentPage(1)
      setTotalPages(1)
      // Refetch movies to ensure fresh data
      fetchMovies()
    }
  }, [reset])

  const fetchMovies = async () => {
    try {
      const [trending, upcoming, topRated] = await Promise.all([
        getTrendingMovies(),
        getUpcomingMovies(),
        getTopRatedMovies(),
      ])
      setTrendingMovies(trending || [])
      setUpcomingMovies(upcoming || [])
      setTopRatedMovies(topRated || [])
    } catch (error) {
      console.error("Error fetching movies:", error)
    } finally {
      setLoading(false)
    }
  }

  // State for pagination
  const [currentPage, setCurrentPage] = useState<number>(1)
  const [totalPages, setTotalPages] = useState<number>(1)

  // Function to fetch movies by genre with pagination
  const fetchMoviesByGenre = async (genreId: number, genreName: string, page = 1) => {
    try {
      setGenreLoading(true)
      const { results, total_pages } = await getMoviesByGenre(genreId, page)
      setGenreMovies(results)
      setTotalPages(total_pages)
      setCurrentPage(page)
      setSelectedGenre(genreName)
      setSelectedGenreId(genreId)
    } catch (error) {
      console.error("Error fetching movies by genre:", error)
    } finally {
      setGenreLoading(false)
    }
  }

  // Function to handle page navigation
  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > totalPages) return

    if (selectedGenreId) {
      fetchMoviesByGenre(selectedGenreId, selectedGenre, newPage)
    }
  }

  // Function to reset to home screen
  const resetToHome = () => {
    setSelectedGenre("")
    setSelectedGenreId(undefined)
    setGenreMovies([])
    setIsSearching(false)
    setSearchQuery("")
    setSearchResults([])
    setCurrentPage(1)
    setTotalPages(1)
    fetchMovies()
  }

  const handleSearch = async () => {
    if (searchQuery.trim() === "") {
      setSearchResults([])
      return
    }
    try {
      const results = await searchMovies(searchQuery)
      setSearchResults(results || [])
    } catch (error) {
      console.error("Error searching movies:", error)
    }
  }

  const toggleSearch = () => {
    setIsSearching(!isSearching)
    if (isSearching) {
      setSearchQuery("")
      setSearchResults([])
    }
  }

  const handleSeeAll = (type: "trending" | "upcoming" | "top_rated") => {
    router.push({
      pathname: "/movies",
      params: { type, showTwoColumns: "true" },
    })
  }

  const handleMoviePress = (movieId: number) => {
    router.push(`/movie/${movieId}`)
  }

  useEffect(() => {
    fetchMovies()
  }, [])

  useEffect(() => {
    const timer = setTimeout(() => {
      if (isSearching && searchQuery.trim()) {
        handleSearch()
      } else if (isSearching && searchQuery.trim() === "") {
        setSearchResults([])
      }
    }, 300) // Debounce the search by 300ms
    return () => clearTimeout(timer)
  }, [searchQuery, isSearching])

  if (loading) {
    return <Loading message="Loading movies..." />
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={[styles.container, { paddingTop: STATUSBAR_HEIGHT }]}>
        <View style={styles.header}>
          <View style={styles.titleContainer}>
            <Text style={styles.headerTitle}>
              <Text style={styles.headerTitleFirstLetter}>M</Text>
              <Text style={styles.headerTitleText}>ovies</Text>
            </Text>
          </View>
          <View style={styles.secondaryHeader}>
            <View style={{ flex: 1, alignItems: "flex-start" }}>
              {!isSearching && selectedGenre ? (
                <Text style={styles.trendingHeader}>{selectedGenre}</Text>
              ) : (
                !isSearching && trendingMovies?.length > 0 && <Text style={styles.trendingHeader}>Trending</Text>
              )}
            </View>
            <TouchableOpacity onPress={toggleSearch} style={styles.searchButton}>
              <Ionicons name="search" size={24} color={Colors.text.dark} />
            </TouchableOpacity>
          </View>
          {isSearching && (
            <View style={styles.searchContainer}>
              <View style={styles.searchBar}>
                <Ionicons name="search" size={20} color={Colors.textSecondary.dark} style={styles.searchIconStyle} />
                <TextInput
                  style={styles.searchInput}
                  placeholder="Search movies..."
                  placeholderTextColor={Colors.textSecondary.dark}
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                  autoFocus
                />
                <TouchableOpacity onPress={toggleSearch} style={styles.searchCancelButton}>
                  <Ionicons name="close" size={20} color={Colors.text.dark} />
                </TouchableOpacity>
              </View>
            </View>
          )}
        </View>

        {isSearching && searchResults?.length > 0 ? (
          <FlatList
            key="search-results-grid"
            data={searchResults}
            numColumns={2}
            columnWrapperStyle={styles.gridContainer}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.scrollContent}
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.gridItem} onPress={() => handleMoviePress(item.id)}>
                <MovieCard id={item.id} title={item.title} posterPath={item.poster_path} size="medium" />
              </TouchableOpacity>
            )}
          />
        ) : selectedGenre && genreMovies.length > 0 ? (
          <>
            {genreLoading ? (
              <View style={styles.genreLoadingContainer}>
                <ActivityIndicator size="large" color={Colors.primary.dark} />
                <Text style={styles.genreLoadingText}>Loading {selectedGenre} movies...</Text>
              </View>
            ) : (
              <FlatList
                key="genre-results-grid"
                data={genreMovies}
                numColumns={2}
                columnWrapperStyle={styles.gridContainer}
                keyExtractor={(item) => item.id.toString()}
                contentContainerStyle={styles.scrollContent}
                renderItem={({ item }) => (
                  <TouchableOpacity style={styles.gridItem} onPress={() => handleMoviePress(item.id)}>
                    <MovieCard id={item.id} title={item.title} posterPath={item.poster_path} size="medium" />
                    <View style={styles.ratingBadge}>
                      <Ionicons name="star" size={12} color="#FFD700" />
                      <Text style={styles.ratingText}>{item.vote_average.toFixed(1)}</Text>
                    </View>
                  </TouchableOpacity>
                )}
                ListFooterComponent={
                  <View style={styles.paginationContainer}>
                    <TouchableOpacity
                      style={[styles.pageButton, currentPage === 1 && styles.disabledButton]}
                      onPress={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1}
                    >
                      <Text style={styles.pageButtonText}>Previous</Text>
                    </TouchableOpacity>

                    <View style={styles.pageNumbersContainer}>
                      <Text style={styles.pageInfo}>
                        Page {currentPage} of {totalPages}
                      </Text>
                    </View>

                    <TouchableOpacity
                      style={[styles.pageButton, currentPage === totalPages && styles.disabledButton]}
                      onPress={() => handlePageChange(currentPage + 1)}
                      disabled={currentPage === totalPages}
                    >
                      <Text style={styles.pageButtonText}>Next</Text>
                    </TouchableOpacity>
                  </View>
                }
              />
            )}
            {/* Enhanced floating home button */}
            <FloatingHomeButton onPress={resetToHome} />
          </>
        ) : (
          <FlatList
            key="home-content-list"
            data={[{ key: "hero" }, { key: "genres" }, { key: "upcoming" }, { key: "topRated" }]}
            keyExtractor={(item) => item.key}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.scrollContent}
            renderItem={({ item }) => {
              if (item.key === "hero" && trendingMovies?.length > 0 && !isSearching) {
                return (
                  <View style={styles.carouselContainer}>
                    <HeroSlider movies={trendingMovies.slice(0, 5)} />
                  </View>
                )
              } else if (item.key === "genres") {
                return <GenreScroll onSelectGenre={fetchMoviesByGenre} selectedGenreId={selectedGenreId} />
              } else if (item.key === "upcoming" && upcomingMovies?.length > 0) {
                return (
                  <View>
                    <View style={styles.sectionHeader}>
                      <Text style={styles.upcomingSectionTitle}>Upcoming</Text>
                      <TouchableOpacity style={styles.seeAllButton} onPress={() => handleSeeAll("upcoming")}>
                        <Text style={styles.seeAllText}>See All</Text>
                        <Ionicons name="chevron-forward" size={16} color={Colors.primary.dark} />
                      </TouchableOpacity>
                    </View>
                    <HeroSlider movies={upcomingMovies.slice(0, 5)} />
                  </View>
                )
              } else if (item.key === "topRated" && topRatedMovies?.length > 0) {
                return (
                  <View style={{ marginTop: 30 }}>
                    <View style={styles.sectionHeader}>
                      <Text style={styles.topRatedSectionTitle}>Top Rated</Text>
                      <TouchableOpacity style={styles.seeAllButton} onPress={() => handleSeeAll("top_rated")}>
                        <Text style={styles.seeAllText}>See All</Text>
                        <Ionicons name="chevron-forward" size={16} color={Colors.primary.dark} />
                      </TouchableOpacity>
                    </View>
                    <HeroSlider movies={topRatedMovies.slice(0, 5)} />
                  </View>
                )
              }
              return null
            }}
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
  paginationContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 20,
    marginBottom: 20,
  },
  pageButton: {
    backgroundColor: Colors.primary.dark,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  disabledButton: {
    backgroundColor: Colors.border.dark,
    opacity: 0.5,
  },
  pageButtonText: {
    color: Colors.text.dark,
    fontFamily: "Poppins-Medium",
    fontSize: 14,
  },
  pageNumbersContainer: {
    backgroundColor: Colors.card.dark,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border.dark,
  },
  pageInfo: {
    color: Colors.text.dark,
    fontFamily: "Poppins-Regular",
    fontSize: 14,
    textAlign: "center",
  },
  container: {
    flex: 1,
    backgroundColor: Colors.background.dark,
  },
  header: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 10,
  },
  titleContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  headerTitle: {
    color: Colors.text.dark,
    fontSize: 34,
    fontFamily: "Poppins-ExtraBold",
    letterSpacing: 1,
    textAlign: "center",
    fontWeight: "800",
  },
  headerTitleFirstLetter: {
    color: Colors.primary.dark,
  },
  headerTitleText: {
    fontFamily: "Poppins-ExtraBold",
  },
  secondaryHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
  },
  trendingHeader: {
    color: Colors.text.dark,
    fontSize: 22,
    fontFamily: "Poppins-Bold",
    letterSpacing: 0.5,
    fontWeight: "700",
  },
  searchButton: {
    padding: 8,
    backgroundColor: Colors.card.dark,
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  searchBar: {
    height: 46,
    backgroundColor: Colors.card.dark,
    borderRadius: 23,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: Colors.border.dark,
  },
  searchIconStyle: {
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    color: Colors.text.dark,
    paddingVertical: 8,
    fontFamily: "Poppins-Regular",
    fontSize: 16,
  },
  searchCancelButton: {
    padding: 8,
    marginLeft: 8,
  },
  scrollContent: {
    paddingBottom: 20,
  },
  carouselContainer: {
    marginBottom: 10,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  upcomingSectionTitle: {
    color: Colors.text.dark,
    fontSize: FontSizes.h3,
    fontFamily: Fonts.heading.bold,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  topRatedSectionTitle: {
    color: Colors.text.dark,
    fontSize: FontSizes.h3,
    fontFamily: Fonts.heading.bold,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  seeAllButton: {
    flexDirection: "row",
    alignItems: "center",
  },
  seeAllText: {
    color: Colors.primary.dark,
    fontSize: 16,
    fontFamily: "Poppins-Medium",
    marginRight: 4,
  },
  gridContainer: {
    justifyContent: "space-between",
    paddingHorizontal: 16,
  },
  gridItem: {
    width: "48%",
    marginBottom: 16,
    borderRadius: 10,
    overflow: "hidden",
    position: "relative",
  },
  ratingBadge: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "rgba(0,0,0,0.7)",
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 4,
    flexDirection: "row",
    alignItems: "center",
  },
  ratingText: {
    color: "#FFD700",
    fontSize: 12,
    fontFamily: "Poppins-Medium",
    marginLeft: 4,
  },
  horizontalListContainer: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingRight: 4,
  },
  horizontalItem: {
    width: 140,
    marginRight: 12,
    borderRadius: 8,
    overflow: "hidden",
  },
  genreLoadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  genreLoadingText: {
    color: Colors.text.dark,
    fontSize: 16,
    fontFamily: "Poppins-Medium",
    marginTop: 16,
  },
})
