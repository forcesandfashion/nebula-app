import { Ionicons } from "@expo/vector-icons"
import { Tabs } from "expo-router"
import { Platform, View } from "react-native"
import { useSafeAreaInsets } from "react-native-safe-area-context"

export default function TabLayout() {
  const insets = useSafeAreaInsets()

  const getBottomPadding = () => {
    if (Platform.OS === "ios") {
      return (insets.bottom > 0 ? insets.bottom : 20) + 8
    } else {
      return insets.bottom + 8
    }
  }

  const bottomPadding = getBottomPadding()

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: "#6C63FF",
        tabBarInactiveTintColor: "#999",
        tabBarStyle: {
          backgroundColor: "#FFFFFF",
          borderTopWidth: 1,
          borderTopColor: "#F0F0F0",
          height: 60 + bottomPadding,
          paddingBottom: bottomPadding,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: "500",
          marginBottom: 4,
        },
        headerStyle: {
          backgroundColor: "#FFFFFF",
          shadowColor: "transparent",
          elevation: 0,
        },
        headerTitleStyle: {
          color: "#1A1A2E",
          fontWeight: "bold",
        },
        headerTitleAlign: "center",
        tabBarItemStyle: {
          justifyContent: "center",
          alignItems: "center",
          marginVertical: 4,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color, size, focused }) => (
            <View
              style={{
                padding: 4,
                borderRadius: 8,
                backgroundColor: focused ? "rgba(108, 99, 255, 0.1)" : "transparent",
              }}
            >
              <Ionicons name="home" size={size} color={color} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="connections"
        options={{
          title: "Connections",
          tabBarIcon: ({ color, size, focused }) => (
            <View
              style={{
                padding: 4,
                borderRadius: 8,
                backgroundColor: focused ? "rgba(108, 99, 255, 0.1)" : "transparent",
              }}
            >
              <Ionicons name="people" size={size} color={color} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="messages"
        options={{
          title: "Messages",
          tabBarIcon: ({ color, size, focused }) => (
            <View
              style={{
                padding: 4,
                borderRadius: 8,
                backgroundColor: focused ? "rgba(108, 99, 255, 0.1)" : "transparent",
              }}
            >
              <Ionicons name="chatbubbles" size={size} color={color} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="investments"
        options={{
          title: "Investments",
          tabBarIcon: ({ color, size, focused }) => (
            <View
              style={{
                padding: 4,
                borderRadius: 8,
                backgroundColor: focused ? "rgba(108, 99, 255, 0.1)" : "transparent",
              }}
            >
              <Ionicons name="wallet" size={size} color={color} />
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, size, focused }) => (
            <View
              style={{
                padding: 4,
                borderRadius: 8,
                backgroundColor: focused ? "rgba(108, 99, 255, 0.1)" : "transparent",
              }}
            >
              <Ionicons name="person" size={size} color={color} />
            </View>
          ),
        }}
      />
    </Tabs>
  )
}
