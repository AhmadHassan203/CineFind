"use client"
import { StyleSheet, Text, View, TouchableOpacity, ScrollView, Platform, StatusBar } from "react-native"
import { useRouter } from "expo-router"
import type { Movie } from "@/api/tmdb"
import MovieCard from "@/components/movies/MovieCard"
import Colors from "@/constants/Colors"
import { Ionicons } from "@expo/vector-icons"

// Calculate status bar height for safe area
const STATUSBAR_HEIGHT = Platform.OS === "ios" ? 44 : StatusBar.currentHeight || 0

interface MovieSectionProps {
  title: string
  movies: Movie[]
  seeAllRoute?: string
}

export default function MovieSection({
  title,
  movies,
  seeAllRoute,
  size = "small",
}: MovieSectionProps & { size?: "small" | "medium" | "large" }) {
  const router = useRouter()

  if (!movies || movies.length === 0) {
    return null
  }

  const handleSeeAll = () => {
    if (seeAllRoute) {
      router.push(seeAllRoute as any)
    }
  }

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: STATUSBAR_HEIGHT + 10 }]}>
        <TouchableOpacity onPress={() => router.push("/")} style={{ marginRight: 12, padding: 4 }}>
          <Ionicons name="arrow-back" size={24} color={Colors.text.dark} />
        </TouchableOpacity>
        <Text style={styles.title}>{title}</Text>
        {seeAllRoute && (
          <TouchableOpacity onPress={handleSeeAll}>
            <Text style={styles.seeAll}>See All</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Changed from FlatList to ScrollView with a View container for better scrolling */}
      <ScrollView
        horizontal={true}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.genreScrollContainer}
      >
        <View style={styles.genreContainer}>
          {movies.map((item) => (
            <View key={item.id.toString()} style={styles.cardContainer}>
              <MovieCard id={item.id} title={item.title} posterPath={item.poster_path} size={size} />
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 32,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    color: Colors.text.dark,
    fontFamily: "Poppins-Bold",
    letterSpacing: 0.5,
    flex: 1,
  },
  seeAll: {
    fontSize: 16,
    color: Colors.primary.dark,
    fontWeight: "600",
    fontFamily: "Poppins-Medium",
  },
  // New styles for horizontal scrolling genres
  genreScrollContainer: {
    paddingLeft: 16,
    paddingRight: 16,
  },
  genreContainer: {
    flexDirection: "row",
    paddingBottom: 16,
  },
  cardContainer: {
    width: 150,
    paddingRight: 16,
    marginBottom: 16,
  },
})
