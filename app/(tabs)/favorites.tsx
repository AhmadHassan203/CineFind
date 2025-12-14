"use client"

import React, { useState } from "react"
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Alert } from "react-native"
import { useFocusEffect } from "expo-router"
import { Ionicons, MaterialIcons } from "@expo/vector-icons"
import Colors from "@/constants/Colors"
import { Fonts, FontSizes, LineHeights } from "@/constants/Fonts"
import { getFavorites, toggleFavorite } from "@/utils/favorites"
import MovieCard from "@/components/movies/MovieCard"
import "react-native-reanimated"
import Animated, { FadeInUp, FadeIn } from "react-native-reanimated"
import type { Movie } from "@/api/tmdb"
import { useRouter } from "expo-router"
import { LinearGradient } from "expo-linear-gradient"

export default function FavoritesScreen() {
  const [favorites, setFavorites] = useState<Movie[]>([])
  const [isEditing, setIsEditing] = useState(false)
  const router = useRouter()

  const loadFavorites = async () => {
    const favs = await getFavorites()
    setFavorites(favs)
  }

  useFocusEffect(
    React.useCallback(() => {
      loadFavorites()
      return () => {
        setIsEditing(false)
      }
    }, []),
  )

  const handleToggleFavorite = async (movieId: number) => {
    const movie = favorites.find((f) => f.id === movieId)
    if (movie) {
      await toggleFavorite(movie)
      loadFavorites()
    }
  }

  const handleClearFavorites = () => {
    Alert.alert(
      "Clear Favorites",
      "Are you sure you want to remove all favorites?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Clear",
          style: "destructive",
          onPress: async () => {
            // Clear all favorites
            for (const movie of favorites) {
              await toggleFavorite(movie)
            }
            loadFavorites()
          },
        },
      ],
      { cancelable: true },
    )
  }

  const handleMoviePress = (movieId: number) => {
    if (!isEditing) {
      router.push(`/movie/${movieId}`)
    }
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[Colors.background.dark, "rgba(18,18,18,0.8)", "rgba(18,18,18,0)"]}
        style={styles.headerGradient}
      />

      <Animated.View entering={FadeIn} style={styles.header}>
        <Text style={styles.headerTitle}>My Favorites</Text>
        <View style={styles.headerButtons}>
          {favorites.length > 0 && (
            <>
              <TouchableOpacity style={styles.editButton} onPress={() => setIsEditing(!isEditing)}>
                <MaterialIcons name={isEditing ? "done" : "edit"} size={24} color={Colors.text.dark} />
              </TouchableOpacity>
              {isEditing && (
                <TouchableOpacity style={styles.clearButton} onPress={handleClearFavorites}>
                  <MaterialIcons name="delete" size={24} color={Colors.text.dark} />
                </TouchableOpacity>
              )}
            </>
          )}
        </View>
      </Animated.View>

      {favorites.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="heart-dislike" size={64} color={Colors.textSecondary.dark} />
          <Text style={styles.emptyTitle}>No favorites yet</Text>
          <Text style={styles.emptyText}>Tap the heart icon on movies to add them here</Text>
          <TouchableOpacity style={styles.browseButton} onPress={() => router.push("/")}>
            <Text style={styles.browseButtonText}>Browse Movies</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={favorites}
          numColumns={2}
          columnWrapperStyle={styles.gridContainer}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item, index }) => (
            <Animated.View entering={FadeInUp.delay(index * 100)} style={styles.gridItem}>
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => handleMoviePress(item.id)}
                style={styles.movieCardContainer}
              >
                <MovieCard id={item.id} title={item.title} posterPath={item.poster_path} size="medium" />
                <TouchableOpacity
                  style={[styles.favoriteButton, isEditing && styles.editingFavoriteButton]}
                  onPress={() => handleToggleFavorite(item.id)}
                >
                  <Ionicons
                    name={isEditing ? "close-circle" : "heart"}
                    size={isEditing ? 28 : 24}
                    color={Colors.primary.dark}
                  />
                </TouchableOpacity>
              </TouchableOpacity>
              <View style={styles.movieInfoContainer}>
                <Text style={styles.movieTitle} numberOfLines={1}>
                  {item.title}
                </Text>
                <View style={styles.ratingContainer}>
                  <Ionicons name="star" size={14} color="#FFD700" />
                  <Text style={styles.ratingText}>{item.vote_average?.toFixed(1) || "N/A"}</Text>
                </View>
              </View>
            </Animated.View>
          )}
          contentContainerStyle={styles.listContent}
        />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background.dark,
    paddingTop: 60,
  },
  headerGradient: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 120,
    zIndex: -1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    marginBottom: 20,
  },
  headerTitle: {
    color: Colors.text.dark,
    fontSize: 28,
    fontFamily: "Poppins-Bold",
    fontWeight: "800",
  },
  headerButtons: {
    flexDirection: "row",
  },
  editButton: {
    backgroundColor: Colors.card.dark,
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 8,
  },
  clearButton: {
    backgroundColor: Colors.card.dark,
    borderRadius: 20,
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 8,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  emptyTitle: {
    color: Colors.text.dark,
    fontSize: FontSizes.h4,
    fontFamily: Fonts.heading.bold,
    fontWeight: "700",
    marginTop: 16,
    letterSpacing: 0.2,
  },
  emptyText: {
    color: Colors.textSecondary.dark,
    fontSize: FontSizes.body,
    fontFamily: Fonts.body.regular,
    textAlign: "center",
    marginTop: 8,
    marginBottom: 24,
    lineHeight: 22,
  },
  browseButton: {
    backgroundColor: Colors.primary.dark,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 30,
  },
  browseButtonText: {
    color: "#fff",
    fontSize: FontSizes.body,
    fontFamily: Fonts.body.medium,
    fontWeight: "600",
  },
  listContent: {
    padding: 8,
    paddingBottom: 80,
  },
  gridContainer: {
    justifyContent: "space-between",
  },
  gridItem: {
    width: "48%",
    marginBottom: 24,
    position: "relative",
  },
  movieCardContainer: {
    position: "relative",
  },
  favoriteButton: {
    position: "absolute",
    top: 8,
    right: 8,
    backgroundColor: "rgba(0,0,0,0.7)",
    borderRadius: 20,
    padding: 6,
  },
  editingFavoriteButton: {
    top: -10,
    right: -10,
    backgroundColor: Colors.background.dark,
    padding: 0,
  },
  movieInfoContainer: {
    marginTop: 8,
    paddingHorizontal: 4,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  movieTitle: {
    color: Colors.text.dark,
    fontSize: 14,
    fontFamily: "Poppins-Medium",
    flex: 1,
  },
  ratingContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.3)",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 12,
  },
  ratingText: {
    color: "#FFD700",
    fontSize: 12,
    fontFamily: "Poppins-Medium",
    marginLeft: 4,
  },
})
