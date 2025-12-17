"use client"

import { auth } from "@/config/firebase"
import { NotificationService } from "@/service/notification.service"
import { Ionicons } from "@expo/vector-icons"
import { useRouter } from "expo-router"
import type React from "react"
import { useEffect, useState } from "react"
import { StyleSheet, Text, TouchableOpacity, View } from "react-native"

interface HomeHeaderProps {
  userName: string
  userType: string
  onLogout: () => void
}

export const HomeHeader: React.FC<HomeHeaderProps> = ({ userName, userType, onLogout }) => {
  const router = useRouter()
  const [unreadCount, setUnreadCount] = useState(0)
  const [loading, setLoading] = useState(false)

  const currentUser = auth.currentUser

  // Subscribe to unread notifications
  useEffect(() => {
    if (!currentUser) return

    setLoading(true)
    const unsubscribe = NotificationService.subscribeToUnreadCount(currentUser.uid, (count) => {
      setUnreadCount(count)
      setLoading(false)
    })

    return () => unsubscribe()
  }, [currentUser])

  const handleNotificationPress = () => {
    router.push("/notifications")
  }

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return "Good Morning"
    if (hour < 18) return "Good Afternoon"
    return "Good Evening"
  }

  return (
    <View style={styles.container}>
      <View style={styles.leftSection}>
        <Text style={styles.greeting}>{getGreeting()}</Text>
        <Text style={styles.userName} numberOfLines={1}>
          {userName || "User"}
        </Text>
      </View>

      <View style={styles.rightSection}>
        <TouchableOpacity style={styles.notificationButton} onPress={handleNotificationPress} activeOpacity={0.7}>
          <Ionicons name="notifications-outline" size={24} color="#666" />
          {unreadCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{unreadCount > 9 ? "9+" : unreadCount}</Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Logout button */}
        <TouchableOpacity style={styles.logoutButton} onPress={onLogout} activeOpacity={0.7}>
          <Ionicons name="log-out-outline" size={24} color="#666" />
        </TouchableOpacity>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: "#FFFFFF",
  },
  leftSection: {
    flex: 1,
  },
  greeting: {
    fontSize: 13,
    color: "#999",
    marginBottom: 3,
  },
  userName: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1A1A2E",
  },
  rightSection: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  notificationButton: {
    padding: 8,
    position: "relative",
  },
  badge: {
    position: "absolute",
    top: 0,
    right: 0,
    backgroundColor: "#EF4444",
    borderRadius: 10,
    minWidth: 20,
    minHeight: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  badgeText: {
    color: "#FFFFFF",
    fontSize: 11,
    fontWeight: "600",
  },
  logoutButton: {
    padding: 8,
  },
})
