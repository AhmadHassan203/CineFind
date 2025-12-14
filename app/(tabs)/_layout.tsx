"use client"

// app/(tabs)/_layout.tsx
import { Tabs } from "expo-router"
import { Ionicons, MaterialIcons } from "@expo/vector-icons"
import Colors from "@/constants/Colors"
import { useRouter } from "expo-router"
import { TouchableOpacity, Platform, StatusBar } from "react-native"

export default function TabLayout() {
  const router = useRouter()
  
  // Calculate safe area for status bar
  const statusBarHeight = Platform.OS === 'ios' ? 20 : StatusBar.currentHeight || 0;

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors.primary.dark,
        tabBarInactiveTintColor: Colors.textSecondary.dark,
        tabBarStyle: {
          backgroundColor: Colors.background.dark,
          borderTopWidth: 0.5,
          borderTopColor: Colors.border.dark,
          height: 60,
        },
        headerShown: false,
        // Add padding to avoid notification bar collision
        contentStyle: {
          paddingTop: statusBarHeight,
        }
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color }) => <MaterialIcons name="home" size={26} color={color} />,
          tabBarButton: (props) => {
            return (
              <TouchableOpacity
                {...props}
                onPress={() => {
                  // Reset navigation stack when home is pressed
                  router.navigate({
                    pathname: "/(tabs)",
                    params: { reset: "true" },
                  })
                }}
                activeOpacity={0.8}
              />
            )
          },
        }}
      />
      <Tabs.Screen
        name="favorites"
        options={{
          title: "Favorites",
          tabBarIcon: ({ color }) => <MaterialIcons name="favorite" size={26} color={color} />,
          tabBarButton: (props) => <TouchableOpacity {...props} activeOpacity={0.8} />,
        }}
      />
      <Tabs.Screen
        name="watchlist"
        options={{
          title: "Watchlist",
          tabBarIcon: ({ color }) => <MaterialIcons name="bookmark" size={26} color={color} />,
          tabBarButton: (props) => <TouchableOpacity {...props} activeOpacity={0.8} />,
        }}
      />
    </Tabs>
  )
}
