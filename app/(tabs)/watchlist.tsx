"use client"

import React, { useState, useEffect } from "react"
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Alert } from "react-native"
import { useFocusEffect } from "expo-router"
import { Ionicons, MaterialIcons } from "@expo/vector-icons"
import Colors from "@/constants/Colors"
import { Fonts, FontSizes, LineHeights } from "@/constants/Fonts"
import { getWatchlist, toggleWatchlist, clearWatchlist, getWatchlistWithDates } from "@/utils/watchlist"
import MovieCard from "@/components/movies/MovieCard"
import "react-native-reanimated"
import Animated, { FadeInUp, FadeIn } from "react-native-reanimated"
import type { Movie } from "@/api/tmdb"
import { useRouter } from "expo-router"

// Interface for movie with date added
interface MovieWithDate extends Movie {
  dateAdded?: number;
}

export default function WatchlistScreen() {
  const [watchlist, setWatchlist] = useState<MovieWithDate[]>([])
  const [isEditing, setIsEditing] = useState(false)
  const router = useRouter()

  const loadWatchlist = async () => {
    // Use the new function that includes dates
    const list = await getWatchlistWithDates()
    setWatchlist(list)
  }

  useFocusEffect(
    React.useCallback(() => {
      loadWatchlist()
      return () => {
        setIsEditing(false)
      }
    }, []),
  )

  const handleToggleWatchlist = async (movieId: number) => {
    const movie = watchlist.find((m) => m.id === movieId)
    if (movie) {
      await toggleWatchlist(movie)
      loadWatchlist()
    }
  }

  const handleClearWatchlist = () => {
    Alert.alert(
      "Clear Watchlist",
      "Are you sure you want to clear your entire watchlist?",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Clear",
          style: "destructive",
          onPress: async () => {
            await clearWatchlist()
            loadWatchlist()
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

  // Function to format the date added
  const formatDateAdded = (timestamp?: number) => {
    if (!timestamp) return "Recently added";
    
    const now = new Date();
    const added = new Date(timestamp);
    const diffTime = Math.abs(now.getTime() - added.getTime());
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return "Added today";
    } else if (diffDays === 1) {
      return "Added yesterday";
    } else {
      return `Added ${diffDays} days ago`;
    }
  }

  return (
    <View style={styles.container}>
      <Animated.View entering={FadeIn} style={styles.header}>
        <Text style={styles.headerTitle}>My Watchlist</Text>
        <View style={styles.headerButtons}>
          {watchlist.length > 0 && (
            <>
              <TouchableOpacity style={styles.editButton} onPress={() => setIsEditing(!isEditing)}>
                <MaterialIcons name={isEditing ? "done" : "edit"} size={24} color={Colors.text.dark} />
              </TouchableOpacity>
              {isEditing && (
                <TouchableOpacity style={styles.clearButton} onPress={handleClearWatchlist}>
                  <MaterialIcons name="delete" size={24} color={Colors.text.dark} />
                </TouchableOpacity>
              )}
            </>
          )}
        </View>
      </Animated.View>

      {watchlist.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="time-outline" size={64} color={Colors.textSecondary.dark} />
          <Text style={styles.emptyTitle}>Your watchlist is empty</Text>
          <Text style={styles.emptyText}>Movies you want to watch later will appear here</Text>
          <TouchableOpacity style={styles.browseButton} onPress={() => router.push("/")}>
            <Text style={styles.browseButtonText}>Browse Movies</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={watchlist}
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
                {isEditing && (
                  <TouchableOpacity
                    style={styles.removeButton}
                    onPress={() => handleToggleWatchlist(item.id)}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <Ionicons name="close-circle" size={28} color={Colors.primary.dark} />
                  </TouchableOpacity>
                )}
              </TouchableOpacity>
              <View style={styles.watchDateContainer}>
                <Ionicons name="time-outline" size={14} color={Colors.textSecondary.dark} />
                <Text style={styles.watchDateText}>{formatDateAdded(item.dateAdded)}</Text>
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
  removeButton: {
    position: "absolute",
    top: -10,
    right: -10,
    backgroundColor: Colors.background.dark,
    borderRadius: 20,
    zIndex: 10,
  },
  watchDateContainer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 8,
    paddingHorizontal: 4,
  },
  watchDateText: {
    color: Colors.textSecondary.dark,
    fontSize: 12,
    fontFamily: "Poppins-Regular",
    marginLeft: 4,
  },
})
