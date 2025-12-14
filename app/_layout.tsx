import React from "react"
import { Stack } from "expo-router"
import { StatusBar } from "expo-status-bar"
import { useFrameworkReady } from "@/hooks/useFrameworkReady"
import Colors from "@/constants/Colors"
import "react-native-reanimated"
import { StyleSheet } from "react-native"

export default function RootLayout() {
  useFrameworkReady()

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: Colors.background.dark },
          animation: "slide_from_right",
          animationDuration: 300,
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="movie/[id]" />
        <Stack.Screen name="actor/[id]" />
        <Stack.Screen name="movies" />
        <Stack.Screen name="+not-found" />
      </Stack>
    </>
  )
}

const styles = StyleSheet.create({
  backButtonContainer: {
    position: "absolute",
    top: 60,
    left: 16,
    zIndex: 10,
  },
  backButton: {
    backgroundColor: "rgba(0,0,0,0.5)",
    borderRadius: 20,
    padding: 8,
  },
})
