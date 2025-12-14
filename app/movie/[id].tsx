"use client"

import { useEffect, useState, useRef } from "react"
import {
  View,
  Text,
  ScrollView,
  Image,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  Animated as RNAnimated,
  Linking,
  FlatList,
  Platform,
  StatusBar,
  ActivityIndicator,
  Alert,
} from "react-native"
import { useLocalSearchParams, useRouter } from "expo-router"
import { LinearGradient } from "expo-linear-gradient"
import { Ionicons, MaterialIcons } from "@expo/vector-icons"
import Colors from "@/constants/Colors"
import { Fonts, FontSizes, LineHeights } from "@/constants/Fonts"
import {
  getMovieDetails,
  getMovieCredits,
  getSimilarMovies,
  getMovieVideos,
  type MovieDetails,
  type Cast,
  type Crew,
  type MovieVideo,
  type Movie,
  BACKDROP_SIZES,
  POSTER_SIZES,
  PROFILE_SIZES,
  DEFAULT_POSTER_URL,
  DEFAULT_BACKDROP_URL,
  DEFAULT_PROFILE_URL,
} from "@/api/tmdb"
import { getFavoriteStatus, toggleFavorite } from "@/utils/favorites"
import { getWatchlistStatus, toggleWatchlist } from "@/utils/watchlist"
import { BlurView } from "expo-blur"
import "react-native-reanimated"
import Animated, { FadeIn, FadeInDown, FadeInLeft } from "react-native-reanimated"

const { width, height } = Dimensions.get("window")
// Calculate status bar height for safe area
const STATUSBAR_HEIGHT = Platform.OS === 'ios' ? 44 : StatusBar.currentHeight || 0;

export default function MovieDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const [movie, setMovie] = useState<MovieDetails | null>(null)
  const [cast, setCast] = useState<Cast[]>([])
  const [crew, setCrew] = useState<Crew[]>([])
  const [similarMovies, setSimilarMovies] = useState<Movie[]>([])
  const [videos, setVideos] = useState<MovieVideo[]>([])
  const [loading, setLoading] = useState(true)
  const [isFavorited, setIsFavorited] = useState(false)
  const [isInWatchlist, setIsInWatchlist] = useState(false)
  const [activeTab, setActiveTab] = useState("about")
  const scrollY = useRef(new RNAnimated.Value(0)).current
  const [selectedTrailer, setSelectedTrailer] = useState<string | null>(null)

  // Animation values
  const headerOpacity = scrollY.interpolate({
    inputRange: [0, 100],
    outputRange: [0, 1],
    extrapolate: "clamp",
  })

  const imageTranslateY = scrollY.interpolate({
    inputRange: [0, 300],
    outputRange: [0, -100],
    extrapolate: "clamp",
  })

  const imageScale = scrollY.interpolate({
    inputRange: [0, 300],
    outputRange: [1, 1.2],
    extrapolate: "clamp",
  })

  useEffect(() => {
    const fetchMovieData = async () => {
      try {
        setLoading(true)
        const [movieData, creditsData, similarData, videosData] = await Promise.all([
          getMovieDetails(Number(id)),
          getMovieCredits(Number(id)),
          getSimilarMovies(Number(id)),
          getMovieVideos(Number(id)),
        ])

        setMovie(movieData)
        const castData = creditsData.cast.slice(0, 15)
        console.log("Cast data received:", castData) // Debug logging
        setCast(castData) // Limit to top 15 cast members
        const crewData = creditsData.crew
          ?.filter((member) => ["Director", "Producer", "Screenplay", "Writer", "Story"].includes(member.job))
          .slice(0, 10) || []
        console.log("Crew data received:", crewData) // Debug logging
        setCrew(crewData) // Get key crew members
        setSimilarMovies(similarData.slice(0, 10))

        // Filter for trailers and teasers
        const filteredVideos = videosData
          .filter((video) => video.site === "YouTube" && (video.type === "Trailer" || video.type === "Teaser"))
          .slice(0, 5)
        setVideos(filteredVideos)

        // Check if movie is in favorites and watchlist
        const [favStatus, watchStatus] = await Promise.all([
          getFavoriteStatus(Number(id)),
          getWatchlistStatus(Number(id)),
        ])
        setIsFavorited(favStatus)
        setIsInWatchlist(watchStatus)
      } catch (error) {
        console.error("Error fetching movie data:", error)
      } finally {
        setLoading(false)
      }
    }

    if (id) {
      fetchMovieData()
    }
  }, [id])

  const handleFavoriteToggle = async () => {
    if (!movie) return

    await toggleFavorite(movie)
    setIsFavorited(!isFavorited)
  }

  const handleWatchlistToggle = async () => {
    if (!movie) return

    const newStatus = await toggleWatchlist(movie)
    setIsInWatchlist(newStatus)

    // Show confirmation toast
    Alert.alert(
      newStatus ? "Added to Watchlist" : "Removed from Watchlist",
      newStatus ? "This movie has been added to your watchlist" : "This movie has been removed from your watchlist",
      [{ text: "OK" }],
      { cancelable: true },
    )
  }

  const formatRuntime = (minutes: number) => {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return `${hours}h ${mins}m`
  }

  const formatCurrency = (amount: number) => {
    if (amount === 0) return "N/A"
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    if (!dateString) return "TBA"
    const date = new Date(dateString)
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    })
  }

  const getDirector = () => {
    const director = crew.find((member) => member.job === "Director")
    return director ? director.name : "Unknown"
  }

  const handlePlayTrailer = () => {
    if (videos.length > 0) {
      Linking.openURL(`https://www.youtube.com/watch?v=${videos[0].key}`)
    }
  }

  const handleWatchYouTube = (videoKey: string) => {
    const youtubeUrl = `https://www.youtube.com/watch?v=${videoKey}`
    Linking.openURL(youtubeUrl)
  }

  const handleSimilarMoviePress = (movieId: number) => {
    router.push(`/movie/${movieId}`)
  }

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary.dark} />
        <Text style={styles.loadingText}>Loading movie details...</Text>
      </View>
    )
  }

  if (!movie) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={64} color={Colors.textSecondary.dark} />
        <Text style={styles.errorText}>Movie not found</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" />

      {/* Animated Header */}
      <RNAnimated.View style={[styles.animatedHeader, { opacity: headerOpacity, paddingTop: STATUSBAR_HEIGHT }]}>
        <BlurView intensity={80} style={styles.blurView}>
          <View style={styles.headerContent}>
            <TouchableOpacity style={styles.headerBackButton} onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={24} color={Colors.text.dark} />
            </TouchableOpacity>
            <Text style={styles.headerTitle} numberOfLines={1}>
              {movie.title}
            </Text>
            <View style={styles.headerActions}>
              <TouchableOpacity style={styles.headerActionButton} onPress={handleWatchlistToggle}>
                <MaterialIcons
                  name={isInWatchlist ? "bookmark" : "bookmark-border"}
                  size={26}
                  color={isInWatchlist ? Colors.primary.dark : Colors.text.dark}
                />
              </TouchableOpacity>
              <TouchableOpacity style={styles.headerActionButton} onPress={handleFavoriteToggle}>
                <MaterialIcons
                  name={isFavorited ? "favorite" : "favorite-border"}
                  size={26}
                  color={isFavorited ? Colors.primary.dark : Colors.text.dark}
                />
              </TouchableOpacity>
            </View>
          </View>
        </BlurView>
      </RNAnimated.View>

      <RNAnimated.ScrollView
        showsVerticalScrollIndicator={false}
        onScroll={RNAnimated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: true }
        )}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingTop: STATUSBAR_HEIGHT }}
        disableScrollViewPanResponder={true}
      >
        {/* Hero Section with Backdrop */}
        <View style={styles.heroContainer}>
          <RNAnimated.View
            style={[
              styles.backdropContainer,
              {
                transform: [{ translateY: imageTranslateY }, { scale: imageScale }],
              },
            ]}
          >
            <Image
              source={{
                uri: movie.backdrop_path
                  ? `${BACKDROP_SIZES.large}${movie.backdrop_path}`
                  : movie.poster_path
                    ? `${POSTER_SIZES.large}${movie.poster_path}`
                    : DEFAULT_BACKDROP_URL,
              }}
              style={styles.backdropImage}
              resizeMode="cover"
            />
            <LinearGradient
              colors={["transparent", "rgba(0,0,0,0.8)", Colors.background.dark]}
              style={styles.backdropGradient}
            />
          </RNAnimated.View>

          {/* Back button and favorite button */}
          <View style={[styles.heroButtonsContainer, { top: STATUSBAR_HEIGHT + 10 }]}>
            <TouchableOpacity style={styles.backButtonHero} onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>
            <View style={styles.heroActionButtons}>
              <TouchableOpacity style={styles.actionButtonHero} onPress={handleWatchlistToggle}>
                <Animated.View entering={FadeIn.delay(300)}>
                  <Ionicons
                    name={isInWatchlist ? "time" : "time-outline"}
                    size={28}
                    color={isInWatchlist ? Colors.primary.dark : "#fff"}
                  />
                </Animated.View>
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionButtonHero} onPress={handleFavoriteToggle}>
                <Animated.View entering={FadeIn.delay(300)}>
                  <Ionicons
                    name={isFavorited ? "heart" : "heart-outline"}
                    size={28}
                    color={isFavorited ? Colors.primary.dark : "#fff"}
                  />
                </Animated.View>
              </TouchableOpacity>
            </View>
          </View>

          {/* Movie Info Overlay */}
          <View style={styles.movieInfoOverlay}>
            <View style={styles.posterAndInfo}>
              <Animated.View entering={FadeIn.delay(200)} style={styles.posterContainer}>
                <Image
                  source={{
                    uri: movie.poster_path ? `${POSTER_SIZES.medium}${movie.poster_path}` : DEFAULT_POSTER_URL,
                  }}
                  style={styles.posterImage}
                  resizeMode="cover"
                />
              </Animated.View>

              <View style={styles.infoContainer}>
                <Animated.Text entering={FadeInDown.delay(300).duration(600)} style={styles.title}>
                  {movie.title}
                </Animated.Text>

                {movie.tagline ? (
                  <Animated.Text entering={FadeInDown.delay(400).duration(600)} style={styles.tagline}>
                    "{movie.tagline}"
                  </Animated.Text>
                ) : null}

                <Animated.View entering={FadeInDown.delay(500).duration(600)} style={styles.statsRow}>
                  <View style={styles.ratingContainer}>
                    <MaterialIcons name="star" size={20} color="#FFD700" />
                    <Text style={styles.rating}>{movie.vote_average.toFixed(1)}</Text>
                    <Text style={styles.ratingLabel}>/10</Text>
                    <Text style={styles.ratingSource}> (TMDB)</Text>
                  </View>
                  <Text style={styles.statDivider}>•</Text>
                  <Text style={styles.releaseDate}>{formatDate(movie.release_date)}</Text>
                  {movie.runtime ? (
                    <>
                      <Text style={styles.statDivider}>•</Text>
                      <Text style={styles.runtime}>{formatRuntime(movie.runtime)}</Text>
                    </>
                  ) : null}
                </Animated.View>

                <Animated.View entering={FadeInDown.delay(600).duration(600)} style={styles.genresContainer}>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} nestedScrollEnabled={true}>
                    {movie.genres.map((genre) => (
                      <View key={genre.id} style={styles.genreTag}>
                        <Text style={styles.genreText}>{genre.name}</Text>
                      </View>
                    ))}
                  </ScrollView>
                </Animated.View>

                {videos.length > 0 && (
                  <Animated.View entering={FadeInDown.delay(700).duration(600)}>
                    <TouchableOpacity style={styles.trailerButton} onPress={handlePlayTrailer}>
                      <Ionicons name="play-circle" size={20} color="#fff" />
                      <Text style={styles.trailerButtonText}>Watch Trailer</Text>
                    </TouchableOpacity>
                  </Animated.View>
                )}
              </View>
            </View>
          </View>
        </View>

        {/* Tabs Navigation */}
        <View style={styles.tabsContainer}>
          <TouchableOpacity
            style={[styles.tabButton, activeTab === "about" && styles.activeTabButton]}
            onPress={() => setActiveTab("about")}
          >
            <Text style={[styles.tabText, activeTab === "about" && styles.activeTabText]}>About</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabButton, activeTab === "cast" && styles.activeTabButton]}
            onPress={() => setActiveTab("cast")}
          >
            <Text style={[styles.tabText, activeTab === "cast" && styles.activeTabText]}>Cast & Crew</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabButton, activeTab === "videos" && styles.activeTabButton]}
            onPress={() => setActiveTab("videos")}
          >
            <Text style={[styles.tabText, activeTab === "videos" && styles.activeTabText]}>Videos</Text>
          </TouchableOpacity>
        </View>

        {/* Tab Content */}
        <View style={styles.tabContent}>
          {activeTab === "about" && (
            <Animated.View entering={FadeIn} style={styles.aboutContainer}>
              <View style={styles.sectionContainer}>
                <Text style={styles.sectionTitle}>Synopsis</Text>
                <Text style={styles.overview}>{movie.overview || "No overview available."}</Text>
              </View>

              <View style={styles.sectionContainer}>
                <Text style={styles.sectionTitle}>Details</Text>
                <View style={styles.detailsGrid}>
                  <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>Status</Text>
                    <Text style={styles.detailValue}>{movie.status}</Text>
                  </View>
                  <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>Release Date</Text>
                    <Text style={styles.detailValue}>{formatDate(movie.release_date)}</Text>
                  </View>
                  <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>Director</Text>
                    <Text style={styles.detailValue}>{getDirector()}</Text>
                  </View>
                  <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>Runtime</Text>
                    <Text style={styles.detailValue}>{movie.runtime ? formatRuntime(movie.runtime) : "N/A"}</Text>
                  </View>
                  <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>Budget</Text>
                    <Text style={styles.detailValue}>{formatCurrency(movie.budget)}</Text>
                  </View>
                  <View style={styles.detailItem}>
                    <Text style={styles.detailLabel}>Revenue</Text>
                    <Text style={styles.detailValue}>{formatCurrency(movie.revenue)}</Text>
                  </View>
                </View>
              </View>

              {movie.production_companies && movie.production_companies.length > 0 && (
                <View style={styles.sectionContainer}>
                  <Text style={styles.sectionTitle}>Production Companies</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.companiesContainer} nestedScrollEnabled={true}>
                    {movie.production_companies.map((company) => (
                      <View key={company.id} style={styles.companyCard}>
                        {company.logo_path ? (
                          <Image
                            source={{ uri: `https://image.tmdb.org/t/p/w200${company.logo_path}` }}
                            style={styles.companyLogo}
                            resizeMode="contain"
                          />
                        ) : (
                          <View style={styles.companyPlaceholder}>
                            <Text style={styles.companyPlaceholderText}>{company.name.charAt(0)}</Text>
                          </View>
                        )}
                        <Text style={styles.companyName} numberOfLines={2}>
                          {company.name}
                        </Text>
                      </View>
                    ))}
                  </ScrollView>
                </View>
              )}

              {similarMovies.length > 0 && (
                <View style={styles.sectionContainer}>
                  <Text style={styles.sectionTitle}>Similar Movies</Text>
                  <FlatList
                    data={similarMovies}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    keyExtractor={(item) => item.id.toString()}
                    contentContainerStyle={styles.similarMoviesContainer}
                    renderItem={({ item }) => (
                      <TouchableOpacity
                        style={styles.similarMovieCard}
                        onPress={() => handleSimilarMoviePress(item.id)}
                      >
                        <Image
                          source={{
                            uri: item.poster_path ? `${POSTER_SIZES.small}${item.poster_path}` : DEFAULT_POSTER_URL,
                          }}
                          style={styles.similarMoviePoster}
                          resizeMode="cover"
                        />
                        <Text style={styles.similarMovieTitle} numberOfLines={2}>
                          {item.title}
                        </Text>
                        <View style={styles.similarMovieRating}>
                          <Ionicons name="star" size={12} color="#FFD700" />
                          <Text style={styles.similarMovieRatingText}>{item.vote_average.toFixed(1)}</Text>
                        </View>
                      </TouchableOpacity>
                    )}
                  />
                </View>
              )}
            </Animated.View>
          )}

          {activeTab === "cast" && (
            <Animated.View entering={FadeIn} style={styles.castContainer}>
              {cast.length > 0 && (
                <View style={styles.sectionContainer}>
                  <Text style={styles.sectionTitle}>Cast</Text>
                  <FlatList
                    data={cast}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    keyExtractor={(item) => item.id.toString() + (item.order?.toString() || "")}
                    contentContainerStyle={styles.castListContainer}
                    renderItem={({ item, index }) => (
                      <Animated.View entering={FadeInLeft.delay(index * 100).duration(400)} style={styles.castCard}>
                        <TouchableOpacity onPress={() => router.push(`/actor/${item.id}`)}>
                          <View style={styles.castImageContainer}>
                            <Image
                              source={{
                                uri: item.profile_path
                                  ? `${PROFILE_SIZES.medium}${item.profile_path}`
                                  : DEFAULT_PROFILE_URL,
                              }}
                              style={styles.castImage}
                              resizeMode="cover"
                              onError={(error) => {
                                console.log(`Image load error for ${item.name}:`, error);
                              }}
                            />
                          </View>
                          <Text style={styles.castName} numberOfLines={2}>
                            {item.name}
                          </Text>
                          <Text style={styles.castCharacter} numberOfLines={2}>
                            {item.character}
                          </Text>
                        </TouchableOpacity>
                      </Animated.View>
                    )}
                  />
                </View>
              )}

              {crew.length > 0 && (
                <View style={styles.sectionContainer}>
                  <Text style={styles.sectionTitle}>Crew</Text>
                  <View style={styles.crewGrid}>
                    {crew.map((member, index) => (
                      <Animated.View
                        key={`${member.id}-${member.job}`}
                        entering={FadeInDown.delay(index * 100).duration(400)}
                        style={styles.crewCard}
                      >
                        <Image
                          source={{
                            uri: member.profile_path
                              ? `${PROFILE_SIZES.medium}${member.profile_path}`
                              : DEFAULT_PROFILE_URL,
                          }}
                          style={styles.crewImage}
                          resizeMode="cover"
                          onError={(error) => {
                            console.log(`Crew image load error for ${member.name}:`, error);
                          }}
                        />
                        <View style={styles.crewInfo}>
                          <Text style={styles.crewName} numberOfLines={2}>
                            {member.name}
                          </Text>
                          <Text style={styles.crewJob} numberOfLines={1}>
                            {member.job}
                          </Text>
                        </View>
                      </Animated.View>
                    ))}
                  </View>
                </View>
              )}
            </Animated.View>
          )}

          {activeTab === "videos" && (
            <Animated.View entering={FadeIn} style={styles.videosContainer}>
              {videos.length > 0 ? (
                <View style={styles.sectionContainer}>
                  <Text style={styles.sectionTitle}>Videos & Trailers</Text>
                  {videos.map((video, index) => (
                    <Animated.View
                      key={video.id}
                      entering={FadeInDown.delay(index * 150).duration(400)}
                      style={styles.videoCard}
                    >
                      <TouchableOpacity
                        style={styles.videoThumbnailContainer}
                        onPress={() => handleWatchYouTube(video.key)}
                      >
                        <Image
                          source={{ uri: `https://img.youtube.com/vi/${video.key}/hqdefault.jpg` }}
                          style={styles.videoThumbnail}
                          resizeMode="cover"
                        />
                        <View style={styles.playIconContainer}>
                          <Ionicons name="play-circle" size={50} color="rgba(255,255,255,0.9)" />
                        </View>
                      </TouchableOpacity>
                      <View style={styles.videoInfo}>
                        <Text style={styles.videoTitle} numberOfLines={2}>
                          {video.name}
                        </Text>
                        <Text style={styles.videoType}>
                          {video.type} • {video.site}
                        </Text>
                      </View>
                    </Animated.View>
                  ))}
                </View>
              ) : (
                <View style={styles.emptyVideosContainer}>
                  <Ionicons name="videocam-off-outline" size={64} color={Colors.textSecondary.dark} />
                  <Text style={styles.emptyVideosText}>No videos available</Text>
                </View>
              )}
            </Animated.View>
          )}
        </View>
      </RNAnimated.ScrollView>

      {/* Trailer Modal - Using YouTube link instead of Video component */}
      {selectedTrailer && (
        <TouchableOpacity style={styles.trailerModalOverlay} activeOpacity={1} onPress={() => setSelectedTrailer(null)}>
          <View style={styles.trailerModalContent}>
            <TouchableOpacity style={styles.closeTrailerButton} onPress={() => setSelectedTrailer(null)}>
              <Ionicons name="close" size={28} color="#fff" />
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.openYoutubeButton}
              onPress={() => {
                Linking.openURL(`https://www.youtube.com/watch?v=${selectedTrailer}`)
                setSelectedTrailer(null)
              }}
            >
              <Ionicons name="logo-youtube" size={40} color="#FF0000" />
              <Text style={styles.openYoutubeText}>Open in YouTube</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.dark,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.background.dark,
  },
  loadingText: {
    color: Colors.text.dark,
    marginTop: 16,
    fontSize: 16,
    fontFamily: "Poppins-Medium",
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: Colors.background.dark,
    padding: 20,
  },
  errorText: {
    color: Colors.text.dark,
    fontSize: 18,
    marginTop: 16,
    marginBottom: 24,
    fontFamily: "Poppins-Medium",
  },
  backButton: {
    backgroundColor: Colors.primary.dark,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  backButtonText: {
    color: Colors.text.dark,
    fontSize: 16,
    fontFamily: "Poppins-Medium",
  },
  animatedHeader: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 100,
    height: 90,
  },
  blurView: {
    flex: 1,
    overflow: "hidden",
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    height: "100%",
  },
  headerBackButton: {
    padding: 8,
  },
  headerTitle: {
    color: Colors.text.dark,
    fontSize: 18,
    fontFamily: "Poppins-SemiBold",
    flex: 1,
    textAlign: "center",
    marginHorizontal: 16,
  },
  headerActions: {
    flexDirection: "row",
  },
  headerActionButton: {
    padding: 8,
    marginLeft: 8,
  },
  heroContainer: {
    height: height * 0.7,
    position: "relative",
  },
  backdropContainer: {
    height: height * 0.7,
    width,
    position: "absolute",
    top: 0,
    left: 0,
  },
  backdropImage: {
    width: "100%",
    height: "100%",
  },
  backdropGradient: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: "70%",
  },
  heroButtonsContainer: {
    position: "absolute",
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    zIndex: 10,
  },
  backButtonHero: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  heroActionButtons: {
    flexDirection: "row",
  },
  actionButtonHero: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 8,
  },
  movieInfoOverlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 16,
  },
  posterAndInfo: {
    flexDirection: "row",
    alignItems: "flex-end",
  },
  posterContainer: {
    width: width * 0.3,
    aspectRatio: 2 / 3,
    borderRadius: 12,
    overflow: "hidden",
    marginRight: 16,
    elevation: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  posterImage: {
    width: "100%",
    height: "100%",
  },
  infoContainer: {
    flex: 1,
  },
  title: {
    color: "#fff",
    fontSize: FontSizes.h2,
    fontFamily: Fonts.heading.bold,
    fontWeight: "700",
    marginBottom: 4,
    letterSpacing: 0.2,
    textShadowColor: "rgba(0,0,0,0.75)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  tagline: {
    color: "#e0e0e0",
    fontSize: FontSizes.bodySmall,
    fontFamily: Fonts.accent.italic,
    marginBottom: 8,
    textShadowColor: "rgba(0,0,0,0.75)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  rating: {
    color: "#fff",
    fontSize: 14,
    fontFamily: "Poppins-Medium",
    fontWeight: "600",
    marginLeft: 4,
  },
  ratingLabel: {
    color: "#e0e0e0",
    fontSize: 12,
    fontFamily: "Poppins-Regular",
    marginLeft: 2,
  },
  ratingSource: {
    color: "#999",
    fontSize: 10,
    fontFamily: "Poppins-Regular",
    marginLeft: 4,
  },
  statDivider: {
    color: "#e0e0e0",
    marginHorizontal: 8,
    fontSize: 14,
  },
  releaseDate: {
    color: "#fff",
    fontSize: 14,
    fontFamily: "Poppins-Regular",
  },
  runtime: {
    color: "#fff",
    fontSize: 14,
    fontFamily: "Poppins-Regular",
  },
  genresContainer: {
    marginBottom: 16,
    maxHeight: 40,
  },
  genreTag: {
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  genreText: {
    color: "#fff",
    fontSize: 12,
    fontFamily: "Poppins-Medium",
  },
  trailerButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.primary.dark,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    alignSelf: "flex-start",
  },
  trailerButtonText: {
    color: "#fff",
    marginLeft: 8,
    fontSize: 14,
    fontFamily: "Poppins-Medium",
  },
  tabsContainer: {
    flexDirection: "row",
    borderBottomWidth: 1,
    borderBottomColor: Colors.border.dark,
    backgroundColor: Colors.background.dark,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 16,
    alignItems: "center",
  },
  activeTabButton: {
    borderBottomWidth: 3,
    borderBottomColor: Colors.primary.dark,
  },
  tabText: {
    color: Colors.textSecondary.dark,
    fontSize: 16,
    fontFamily: "Poppins-Medium",
  },
  activeTabText: {
    color: Colors.text.dark,
    fontFamily: "Poppins-SemiBold",
  },
  tabContent: {
    flex: 1,
    backgroundColor: Colors.background.dark,
    paddingBottom: 40,
  },
  aboutContainer: {
    padding: 16,
  },
  sectionContainer: {
    marginBottom: 24,
  },
  sectionTitle: {
    color: Colors.text.dark,
    fontSize: FontSizes.h4,
    fontFamily: Fonts.heading.bold,
    fontWeight: "700",
    marginBottom: 12,
    letterSpacing: 0.2,
  },
  overview: {
    color: Colors.text.dark,
    fontSize: FontSizes.body,
    fontFamily: Fonts.body.regular,
    lineHeight: 24,
  },
  detailsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  detailItem: {
    width: "48%",
    marginBottom: 16,
  },
  detailLabel: {
    color: Colors.textSecondary.dark,
    fontSize: 14,
    fontFamily: "Poppins-Regular",
    marginBottom: 4,
  },
  detailValue: {
    color: Colors.text.dark,
    fontSize: 16,
    fontFamily: "Poppins-Medium",
  },
  companiesContainer: {
    flexDirection: "row",
    marginTop: 8,
  },
  companyCard: {
    width: 100,
    marginRight: 16,
    alignItems: "center",
  },
  companyLogo: {
    width: 80,
    height: 40,
    backgroundColor: "#fff",
    borderRadius: 8,
    marginBottom: 8,
  },
  companyPlaceholder: {
    width: 80,
    height: 40,
    backgroundColor: "#fff",
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  companyPlaceholderText: {
    fontSize: 20,
    fontWeight: "bold",
    color: Colors.background.dark,
  },
  companyName: {
    color: Colors.text.dark,
    fontSize: 12,
    fontFamily: "Poppins-Regular",
    textAlign: "center",
  },
  similarMoviesContainer: {
    paddingVertical: 8,
  },
  similarMovieCard: {
    width: 120,
    marginRight: 16,
  },
  similarMoviePoster: {
    width: 120,
    height: 180,
    borderRadius: 8,
    marginBottom: 8,
  },
  similarMovieTitle: {
    color: Colors.text.dark,
    fontSize: 14,
    fontFamily: "Poppins-Medium",
    marginBottom: 4,
  },
  similarMovieRating: {
    flexDirection: "row",
    alignItems: "center",
  },
  similarMovieRatingText: {
    color: Colors.textSecondary.dark,
    fontSize: 12,
    fontFamily: "Poppins-Regular",
    marginLeft: 4,
  },
  castContainer: {
    padding: 16,
  },
  castListContainer: {
    paddingVertical: 8,
  },
  castCard: {
    width: 120,
    marginRight: 16,
  },
  castImageContainer: {
    width: 120,
    height: 180,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: Colors.card.dark,
    marginBottom: 8,
  },
  castImage: {
    width: 120,
    height: 180,
    borderRadius: 8,
    marginBottom: 8,
  },
  castName: {
    color: Colors.text.dark,
    fontSize: 14,
    fontFamily: "Poppins-SemiBold",
    marginBottom: 4,
  },
  castCharacter: {
    color: Colors.textSecondary.dark,
    fontSize: 12,
    fontFamily: "Poppins-Regular",
  },
  crewGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  crewCard: {
    width: "48%",
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
  },
  crewImage: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginRight: 12,
  },
  crewInfo: {
    flex: 1,
  },
  crewName: {
    color: Colors.text.dark,
    fontSize: 14,
    fontFamily: "Poppins-SemiBold",
    marginBottom: 2,
  },
  crewJob: {
    color: Colors.textSecondary.dark,
    fontSize: 12,
    fontFamily: "Poppins-Regular",
  },
  videosContainer: {
    padding: 16,
  },
  videoCard: {
    marginBottom: 20,
  },
  videoThumbnailContainer: {
    position: "relative",
    marginBottom: 8,
  },
  videoThumbnail: {
    width: "100%",
    height: 200,
    borderRadius: 8,
  },
  playIconContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.3)",
    borderRadius: 8,
  },
  videoInfo: {
    paddingHorizontal: 4,
  },
  videoTitle: {
    color: Colors.text.dark,
    fontSize: 16,
    fontFamily: "Poppins-SemiBold",
    marginBottom: 4,
  },
  videoType: {
    color: Colors.textSecondary.dark,
    fontSize: 14,
    fontFamily: "Poppins-Regular",
  },
  emptyVideosContainer: {
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
  },
  emptyVideosText: {
    color: Colors.textSecondary.dark,
    fontSize: 16,
    fontFamily: "Poppins-Medium",
    marginTop: 16,
  },
  trailerModalOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.9)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
  },
  trailerModalContent: {
    width: "90%",
    height: 300,
    position: "relative",
  },
  closeTrailerButton: {
    position: "absolute",
    top: -40,
    right: 0,
    zIndex: 1001,
    padding: 8,
  },
  trailerVideo: {
    width: "100%",
    height: "100%",
  },
  openYoutubeButton: {
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.1)",
    padding: 20,
    borderRadius: 12,
  },
  openYoutubeText: {
    color: "#fff",
    fontSize: 16,
    fontFamily: "Poppins-Medium",
    marginTop: 10,
  },
})
