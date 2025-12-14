"use client"

import * as React from "react"
import { StyleSheet, Text, View, TouchableOpacity, ScrollView } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import Colors from "@/constants/Colors"
import { Fonts, FontSizes } from "@/constants/Fonts"
import { LinearGradient } from "expo-linear-gradient"

// Common movie genres with their TMDb IDs and icons
const GENRES = [
  { id: 28, name: "Action", icon: "flame" },
  { id: 12, name: "Adventure", icon: "compass" },
  { id: 16, name: "Animation", icon: "color-palette" },
  { id: 35, name: "Comedy", icon: "happy" },
  { id: 80, name: "Crime", icon: "finger-print" },
  { id: 99, name: "Documentary", icon: "film" },
  { id: 18, name: "Drama", icon: "person" },
  { id: 14, name: "Fantasy", icon: "planet" },
  { id: 27, name: "Horror", icon: "skull" },
  { id: 10749, name: "Romance", icon: "heart" },
  { id: 878, name: "Sci-Fi", icon: "rocket" },
  { id: 53, name: "Thriller", icon: "flash" },
]

interface GenreSectionProps {
  onSelectGenre: (genreId: number, genreName: string) => void
  selectedGenreId?: number
}

export default function GenreSection({ onSelectGenre, selectedGenreId }: GenreSectionProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Genres</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContainer}
      >
        {GENRES.map((genre) => (
          <TouchableOpacity
            key={genre.id}
            style={[
              styles.genreCard,
              selectedGenreId === genre.id && styles.selectedGenreCard
            ]}
            onPress={() => onSelectGenre(genre.id, genre.name)}
            activeOpacity={0.7}
          >
            <LinearGradient
              colors={selectedGenreId === genre.id 
                ? [Colors.primary.dark, "#2A2A2A"] 
                : ["#3A3A3A", "#1A1A1A"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.gradient}
            >
              <Ionicons 
                name={genre.icon as any} 
                size={24} 
                color={selectedGenreId === genre.id ? "#fff" : Colors.textSecondary.dark} 
              />
              <Text style={[
                styles.genreText,
                selectedGenreId === genre.id && styles.selectedGenreText
              ]}>
                {genre.name}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    marginVertical: 16,
  },
  sectionTitle: {
    fontSize: FontSizes.h4,
    fontWeight: "700",
    color: Colors.text.dark,
    marginBottom: 12,
    paddingHorizontal: 16,
    fontFamily: Fonts.heading.bold,
    letterSpacing: 0.2,
  },
  scrollContainer: {
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  genreCard: {
    width: 110,
    height: 90,
    marginRight: 12,
    borderRadius: 12,
    overflow: "hidden",
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
  },
  selectedGenreCard: {
    borderWidth: 2,
    borderColor: Colors.primary.dark,
  },
  gradient: {
    width: "100%",
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
    padding: 10,
  },
  genreText: {
    color: Colors.textSecondary.dark,
    fontSize: FontSizes.bodySmall,
    fontWeight: "600",
    marginTop: 8,
    textAlign: "center",
    fontFamily: Fonts.body.semiBold,
  },
  selectedGenreText: {
    color: "#fff",
  }
})
