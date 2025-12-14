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
  FlatList,
  Platform,
  StatusBar,
  ActivityIndicator,
  Animated as RNAnimated,
} from "react-native"
import { useLocalSearchParams, useRouter } from "expo-router"
import { LinearGradient } from "expo-linear-gradient"
import { Ionicons, MaterialIcons } from "@expo/vector-icons"
import Colors from "@/constants/Colors"
import { Fonts, FontSizes, LineHeights } from "@/constants/Fonts"
import {
  getPersonDetails,
  getPersonMovieCredits,
  getPersonImages,
  type PersonDetails,
  type PersonMovieCredit,
  type PersonImage,
  PROFILE_SIZES,
  POSTER_SIZES,
  DEFAULT_PROFILE_URL,
  DEFAULT_POSTER_URL,
} from "@/api/tmdb"
import { BlurView } from "expo-blur"
import "react-native-reanimated"
import Animated, { FadeIn, FadeInDown, FadeInLeft } from "react-native-reanimated"
import ReadMore from "@/components/UI/ReadMore"

const { width, height } = Dimensions.get("window")
const PROFILE_SIZE = width * 0.4
// Calculate status bar height for safe area
const STATUSBAR_HEIGHT = Platform.OS === 'ios' ? 44 : StatusBar.currentHeight || 0;

export default function ActorDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const router = useRouter()
  const [person, setPerson] = useState<PersonDetails | null>(null)
  const [movies, setMovies] = useState<PersonMovieCredit[]>([])
  const [photos, setPhotos] = useState<PersonImage[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("about")
  const scrollY = useRef(new RNAnimated.Value(0)).current

  // Animation values
  const headerOpacity = scrollY.interpolate({
    inputRange: [0, 100],
    outputRange: [0, 1],
    extrapolate: "clamp",
  })

  const imageTranslateY = scrollY.interpolate({
    inputRange: [0, 300],
    outputRange: [0, -50],
    extrapolate: "clamp",
  })

  const imageScale = scrollY.interpolate({
    inputRange: [0, 300],
    outputRange: [1, 1.1],
    extrapolate: "clamp",
  })

  useEffect(() => {
    const fetchPersonData = async () => {
      if (!id) return

      try {
        setLoading(true)
        const [personData, movieCreditsData, imagesData] = await Promise.all([
          getPersonDetails(Number(id)),
          getPersonMovieCredits(Number(id)),
          getPersonImages(Number(id)),
        ])

        setPerson(personData)

        // Sort movies by popularity and filter out those without posters
        const sortedMovies = movieCreditsData.cast
          .filter((movie) => !!movie.poster_path)
          .sort((a, b) => b.vote_average - a.vote_average)

        setMovies(sortedMovies)
        
        // Set photos, sorted by vote average
        const sortedPhotos = imagesData.profiles
          .sort((a, b) => b.vote_average - a.vote_average)
          .slice(0, 20) // Limit to 20 photos
        
        setPhotos(sortedPhotos)
        console.log("Photos loaded:", sortedPhotos.length)
      } catch (error) {
        console.error("Error fetching person details:", error)
      } finally {
        setLoading(false)
      }
    }

    fetchPersonData()
  }, [id])

  const getGenderText = (gender: string | number) => {
    const genderNum = typeof gender === "string" ? parseInt(gender) : gender
    switch (genderNum) {
      case 1:
        return "Female"
      case 2:
        return "Male"
      default:
        return "Not specified"
    }
  }

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "Unknown"
    try {
      const date = new Date(dateString)
      return date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    } catch (e) {
      return "Unknown"
    }
  }

  const calculateAge = (birthday: string | null, deathday: string | null) => {
    if (!birthday) return null

    const birthDate = new Date(birthday)
    const endDate = deathday ? new Date(deathday) : new Date()
    
    let age = endDate.getFullYear() - birthDate.getFullYear()
    const m = endDate.getMonth() - birthDate.getMonth()
    
    if (m < 0 || (m === 0 && endDate.getDate() < birthDate.getDate())) {
      age--
    }
    
    return age
  }

  const handleMoviePress = (movieId: number) => {
    router.push(`/movie/${movieId}`)
  }

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary.dark} />
        <Text style={styles.loadingText}>Loading actor details...</Text>
      </View>
    )
  }

  if (!person) {
    return (
      <View style={styles.errorContainer}>
        <Ionicons name="alert-circle-outline" size={64} color={Colors.textSecondary.dark} />
        <Text style={styles.errorText}>Actor not found</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>Go Back</Text>
        </TouchableOpacity>
      </View>
    )
  }

  const age = calculateAge(person.birthday, person.deathday)
  const profileUrl = person.profile_path ? `${PROFILE_SIZES.large}${person.profile_path}` : DEFAULT_PROFILE_URL

  // Group movies by type (character roles)
  const leadingRoles = movies.filter(movie => 
    movie.character && 
    !movie.character.includes("uncredited") && 
    !movie.character.includes("Uncredited") &&
    !movie.character.includes("Self") &&
    !movie.character.includes("(voice)")
  ).slice(0, 15)
  
  const voiceRoles = movies.filter(movie => 
    movie.character && movie.character.includes("(voice)")
  ).slice(0, 10)
  
  const cameos = movies.filter(movie => 
    movie.character && (
      movie.character.includes("uncredited") || 
      movie.character.includes("Uncredited") ||
      movie.character.includes("Self")
    )
  ).slice(0, 10)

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
              {person.name}
            </Text>
            <View style={{ width: 40 }} />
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
        {/* Hero Section with Profile */}
        <View style={styles.heroContainer}>
          <LinearGradient
            colors={[Colors.background.dark, "rgba(18,18,18,0.8)", "rgba(18,18,18,0.6)"]}
            style={styles.heroGradient}
          />

          {/* Back button */}
          <View style={[styles.heroButtonsContainer, { top: STATUSBAR_HEIGHT + 10 }]}>
            <TouchableOpacity style={styles.backButtonHero} onPress={() => router.back()}>
              <Ionicons name="arrow-back" size={24} color="#fff" />
            </TouchableOpacity>
          </View>

          {/* Profile Image and Info */}
          <View style={styles.profileSection}>
            <RNAnimated.View
              style={[
                styles.profileImageContainer,
                {
                  transform: [{ translateY: imageTranslateY }, { scale: imageScale }],
                },
              ]}
            >
              <Image source={{ uri: profileUrl }} style={styles.profileImage} resizeMode="cover" />
            </RNAnimated.View>

            <View style={styles.nameContainer}>
              <Animated.Text entering={FadeInDown.delay(300).duration(600)} style={styles.name}>
                {person.name}
              </Animated.Text>

              <Animated.Text entering={FadeInDown.delay(400).duration(600)} style={styles.department}>
                {person.known_for_department}
              </Animated.Text>

              {person.place_of_birth && (
                <Animated.Text entering={FadeInDown.delay(500).duration(600)} style={styles.birthplace}>
                  <MaterialIcons name="location-on" size={16} color={Colors.textSecondary.dark} /> {person.place_of_birth}
                </Animated.Text>
              )}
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
            style={[styles.tabButton, activeTab === "movies" && styles.activeTabButton]}
            onPress={() => setActiveTab("movies")}
          >
            <Text style={[styles.tabText, activeTab === "movies" && styles.activeTabText]}>Movies</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabButton, activeTab === "photos" && styles.activeTabButton]}
            onPress={() => setActiveTab("photos")}
          >
            <Text style={[styles.tabText, activeTab === "photos" && styles.activeTabText]}>Photos</Text>
          </TouchableOpacity>
        </View>

        {/* Tab Content */}
        <View style={styles.tabContent}>
          {activeTab === "about" && (
            <Animated.View entering={FadeIn} style={styles.aboutContainer}>
              <View style={styles.infoGrid}>
                {person.birthday && (
                  <View style={styles.infoItem}>
                    <Text style={styles.infoLabel}>Birthday</Text>
                    <Text style={styles.infoValue}>{formatDate(person.birthday)}</Text>
                    {age !== null && <Text style={styles.infoSubvalue}>{age} years old</Text>}
                  </View>
                )}

                {person.deathday && (
                  <View style={styles.infoItem}>
                    <Text style={styles.infoLabel}>Died</Text>
                    <Text style={styles.infoValue}>{formatDate(person.deathday)}</Text>
                    {age !== null && <Text style={styles.infoSubvalue}>At age {age}</Text>}
                  </View>
                )}

                <View style={styles.infoItem}>
                  <Text style={styles.infoLabel}>Gender</Text>
                  <Text style={styles.infoValue}>{getGenderText(person.gender)}</Text>
                </View>

                <View style={styles.infoItem}>
                  <Text style={styles.infoLabel}>Popularity</Text>
                  <Text style={styles.infoValue}>{person.popularity.toFixed(1)}</Text>
                  <Text style={styles.infoSubvalue}>Trending score</Text>
                </View>
              </View>

              {person.biography && (
                <View style={styles.biographyContainer}>
                  <Text style={styles.sectionTitle}>Biography</Text>
                  <ReadMore text={person.biography} maxLength={300} />
                </View>
              )}

              {leadingRoles.length > 0 && (
                <View style={styles.knownForContainer}>
                  <Text style={styles.sectionTitle}>Known For</Text>
                  <FlatList
                    data={leadingRoles.slice(0, 6)}
                    keyExtractor={(item) => item.id.toString()}
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.moviesList}
                    renderItem={({ item, index }) => (
                      <Animated.View entering={FadeInLeft.delay(index * 100).duration(400)}>
                        <TouchableOpacity
                          style={styles.movieCard}
                          onPress={() => handleMoviePress(item.id)}
                          activeOpacity={0.7}
                        >
                          <Image
                            source={{
                              uri: item.poster_path ? `${POSTER_SIZES.medium}${item.poster_path}` : DEFAULT_POSTER_URL,
                            }}
                            style={styles.moviePoster}
                            resizeMode="cover"
                          />
                          <View style={styles.movieInfo}>
                            <Text style={styles.movieTitle} numberOfLines={2}>
                              {item.title}
                            </Text>
                            <Text style={styles.movieCharacter} numberOfLines={2}>
                              {item.character}
                            </Text>
                            <View style={styles.movieRating}>
                              <MaterialIcons name="star" size={14} color="#FFD700" />
                              <Text style={styles.movieRatingText}>{item.vote_average.toFixed(1)}</Text>
                              <Text style={styles.ratingSourceSmall}> TMDB</Text>
                            </View>
                          </View>
                        </TouchableOpacity>
                      </Animated.View>
                    )}
                  />
                </View>
              )}
            </Animated.View>
          )}

          {activeTab === "movies" && (
            <Animated.View entering={FadeIn} style={styles.moviesContainer}>
              {leadingRoles.length > 0 && (
                <View style={styles.movieSectionContainer}>
                  <Text style={styles.sectionTitle}>Acting</Text>
                  <View style={styles.movieGrid}>
                    {leadingRoles.map((movie, index) => (
                      <Animated.View
                        key={`${movie.id}-${movie.character}`}
                        entering={FadeInDown.delay(index * 50).duration(400)}
                        style={styles.gridMovieCard}
                      >
                        <TouchableOpacity onPress={() => handleMoviePress(movie.id)} activeOpacity={0.7}>
                          <Image
                            source={{
                              uri: movie.poster_path ? `${POSTER_SIZES.small}${movie.poster_path}` : DEFAULT_POSTER_URL,
                            }}
                            style={styles.gridMoviePoster}
                            resizeMode="cover"
                          />
                          <View style={styles.gridMovieInfo}>
                            <Text style={styles.gridMovieTitle} numberOfLines={1}>
                              {movie.title}
                            </Text>
                            <Text style={styles.gridMovieYear} numberOfLines={1}>
                              {movie.release_date ? new Date(movie.release_date).getFullYear() : "TBA"}
                            </Text>
                            <Text style={styles.gridMovieCharacter} numberOfLines={1}>
                              {movie.character}
                            </Text>
                          </View>
                        </TouchableOpacity>
                      </Animated.View>
                    ))}
                  </View>
                </View>
              )}

              {voiceRoles.length > 0 && (
                <View style={styles.movieSectionContainer}>
                  <Text style={styles.sectionTitle}>Voice Acting</Text>
                  <View style={styles.movieGrid}>
                    {voiceRoles.map((movie, index) => (
                      <Animated.View
                        key={`${movie.id}-${movie.character}`}
                        entering={FadeInDown.delay(index * 50).duration(400)}
                        style={styles.gridMovieCard}
                      >
                        <TouchableOpacity onPress={() => handleMoviePress(movie.id)} activeOpacity={0.7}>
                          <Image
                            source={{
                              uri: movie.poster_path ? `${POSTER_SIZES.small}${movie.poster_path}` : DEFAULT_POSTER_URL,
                            }}
                            style={styles.gridMoviePoster}
                            resizeMode="cover"
                          />
                          <View style={styles.gridMovieInfo}>
                            <Text style={styles.gridMovieTitle} numberOfLines={1}>
                              {movie.title}
                            </Text>
                            <Text style={styles.gridMovieYear} numberOfLines={1}>
                              {movie.release_date ? new Date(movie.release_date).getFullYear() : "TBA"}
                            </Text>
                            <Text style={styles.gridMovieCharacter} numberOfLines={1}>
                              {movie.character}
                            </Text>
                          </View>
                        </TouchableOpacity>
                      </Animated.View>
                    ))}
                  </View>
                </View>
              )}

              {cameos.length > 0 && (
                <View style={styles.movieSectionContainer}>
                  <Text style={styles.sectionTitle}>Cameos & Self Appearances</Text>
                  <View style={styles.movieGrid}>
                    {cameos.map((movie, index) => (
                      <Animated.View
                        key={`${movie.id}-${movie.character}`}
                        entering={FadeInDown.delay(index * 50).duration(400)}
                        style={styles.gridMovieCard}
                      >
                        <TouchableOpacity onPress={() => handleMoviePress(movie.id)} activeOpacity={0.7}>
                          <Image
                            source={{
                              uri: movie.poster_path ? `${POSTER_SIZES.small}${movie.poster_path}` : DEFAULT_POSTER_URL,
                            }}
                            style={styles.gridMoviePoster}
                            resizeMode="cover"
                          />
                          <View style={styles.gridMovieInfo}>
                            <Text style={styles.gridMovieTitle} numberOfLines={1}>
                              {movie.title}
                            </Text>
                            <Text style={styles.gridMovieYear} numberOfLines={1}>
                              {movie.release_date ? new Date(movie.release_date).getFullYear() : "TBA"}
                            </Text>
                            <Text style={styles.gridMovieCharacter} numberOfLines={1}>
                              {movie.character}
                            </Text>
                          </View>
                        </TouchableOpacity>
                      </Animated.View>
                    ))}
                  </View>
                </View>
              )}

              {leadingRoles.length === 0 && voiceRoles.length === 0 && cameos.length === 0 && (
                <View style={styles.emptyContainer}>
                  <Ionicons name="film-outline" size={64} color={Colors.textSecondary.dark} />
                  <Text style={styles.emptyText}>No movies available</Text>
                </View>
              )}
            </Animated.View>
          )}

          {activeTab === "photos" && (
            <Animated.View entering={FadeIn} style={styles.photosContainer}>
              {photos && photos.length > 0 ? (
                <FlatList
                  data={photos}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  keyExtractor={(item, index) => `${item.file_path}-${index}`}
                  contentContainerStyle={styles.photosListContainer}
                  renderItem={({ item, index }) => (
                    <Animated.View entering={FadeInLeft.delay(index * 50).duration(300)}>
                      <Image
                        source={{
                          uri: `${PROFILE_SIZES.large}${item.file_path}`,
                        }}
                        style={styles.photoImage}
                        resizeMode="cover"
                      />
                    </Animated.View>
                  )}
                />
              ) : (
                <View style={styles.emptyContainer}>
                  <MaterialIcons name="photo-library" size={64} color={Colors.textSecondary.dark} />
                  <Text style={styles.emptyText}>No photos available</Text>
                </View>
              )}
            </Animated.View>
          )}
        </View>
      </RNAnimated.ScrollView>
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
  heroContainer: {
    height: height * 0.5,
    position: "relative",
    justifyContent: "flex-end",
  },
  heroGradient: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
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
  profileSection: {
    alignItems: "center",
    paddingBottom: 20,
  },
  profileImageContainer: {
    width: PROFILE_SIZE,
    height: PROFILE_SIZE,
    borderRadius: PROFILE_SIZE / 2,
    overflow: "hidden",
    marginBottom: 16,
    borderWidth: 3,
    borderColor: Colors.primary.dark,
  },
  profileImage: {
    width: "100%",
    height: "100%",
  },
  nameContainer: {
    alignItems: "center",
  },
  name: {
    fontSize: 28,
    fontFamily: "Poppins-Bold",
    color: Colors.text.dark,
    marginBottom: 4,
    textAlign: "center",
  },
  department: {
    fontSize: 16,
    fontFamily: "Poppins-Medium",
    color: Colors.primary.dark,
    marginBottom: 8,
    textAlign: "center",
  },
  birthplace: {
    fontSize: 14,
    fontFamily: "Poppins-Regular",
    color: Colors.textSecondary.dark,
    textAlign: "center",
    flexDirection: "row",
    alignItems: "center",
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
  infoGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  infoItem: {
    width: "48%",
    backgroundColor: Colors.card.dark,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
  },
  infoLabel: {
    color: Colors.textSecondary.dark,
    fontSize: 14,
    fontFamily: "Poppins-Regular",
    marginBottom: 4,
  },
  infoValue: {
    color: Colors.text.dark,
    fontSize: 16,
    fontFamily: "Poppins-SemiBold",
    marginBottom: 2,
  },
  infoSubvalue: {
    color: Colors.textSecondary.dark,
    fontSize: 12,
    fontFamily: "Poppins-Regular",
  },
  biographyContainer: {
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
  knownForContainer: {
    marginBottom: 24,
  },
  moviesList: {
    paddingVertical: 8,
  },
  movieCard: {
    width: 160,
    marginRight: 16,
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: Colors.card.dark,
  },
  moviePoster: {
    width: 160,
    height: 240,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  movieInfo: {
    padding: 12,
  },
  movieTitle: {
    color: Colors.text.dark,
    fontSize: 14,
    fontFamily: "Poppins-SemiBold",
    marginBottom: 4,
  },
  movieCharacter: {
    color: Colors.textSecondary.dark,
    fontSize: 12,
    fontFamily: "Poppins-Regular",
    marginBottom: 8,
  },
  movieRating: {
    flexDirection: "row",
    alignItems: "center",
  },
  movieRatingText: {
    color: Colors.textSecondary.dark,
    fontSize: 12,
    fontFamily: "Poppins-Medium",
    marginLeft: 4,
  },
  ratingSourceSmall: {
    color: Colors.textSecondary.dark,
    fontSize: 9,
    fontFamily: "Poppins-Regular",
    marginLeft: 2,
  },
  moviesContainer: {
    padding: 16,
  },
  movieSectionContainer: {
    marginBottom: 24,
  },
  movieGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  gridMovieCard: {
    width: "48%",
    marginBottom: 16,
    borderRadius: 12,
    overflow: "hidden",
    backgroundColor: Colors.card.dark,
  },
  gridMoviePoster: {
    width: "100%",
    height: 180,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
  },
  gridMovieInfo: {
    padding: 12,
  },
  gridMovieTitle: {
    color: Colors.text.dark,
    fontSize: 14,
    fontFamily: "Poppins-SemiBold",
    marginBottom: 2,
  },
  gridMovieYear: {
    color: Colors.primary.dark,
    fontSize: 12,
    fontFamily: "Poppins-Medium",
    marginBottom: 4,
  },
  gridMovieCharacter: {
    color: Colors.textSecondary.dark,
    fontSize: 12,
    fontFamily: "Poppins-Regular",
  },
  photosContainer: {
    padding: 16,
    flex: 1,
  },
  photosListContainer: {
    paddingVertical: 16,
  },
  photoImage: {
    width: 200,
    height: 300,
    borderRadius: 12,
    marginRight: 12,
    backgroundColor: Colors.card.dark,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    padding: 40,
  },
  emptyText: {
    color: Colors.textSecondary.dark,
    fontSize: 16,
    fontFamily: "Poppins-Medium",
    marginTop: 16,
  },
})
