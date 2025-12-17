import { db } from "../config/firebase"
import {
  collection,
  doc,
  updateDoc,
  deleteDoc,
  query,
  where,
  getDocs,
  addDoc,
  serverTimestamp,
  onSnapshot,
  orderBy,
  limit,
} from "firebase/firestore"

export type NotificationType =
  | "connection_request"
  | "connection_accepted"
  | "message"
  | "investment_request"
  | "investment_accepted"
  | "system"

export interface Notification {
  id?: string
  userId: string
  type: NotificationType
  title: string
  message: string
  data?: any
  read: boolean
  createdAt?: any
  updatedAt?: any
}

export class NotificationService {
  // Fetch all notifications for a user
  static async getNotifications(userId: string, limit_count = 50) {
    try {
      const notificationsQuery = query(
        collection(db, "users", userId, "notifications"),
        orderBy("createdAt", "desc"),
        limit(limit_count),
      )

      const snapshot = await getDocs(notificationsQuery)
      const notifications: Notification[] = []

      snapshot.forEach((doc) => {
        notifications.push({
          id: doc.id,
          ...doc.data(),
        } as Notification)
      })

      return notifications
    } catch (error: any) {
      console.error("Error fetching notifications:", error)
      return []
    }
  }

  // Subscribe to real-time notifications
  static subscribeToNotifications(userId: string, onNotifications: (notifications: Notification[]) => void) {
    try {
      const notificationsQuery = query(
        collection(db, "users", userId, "notifications"),
        orderBy("createdAt", "desc"),
        limit(50),
      )

      const unsubscribe = onSnapshot(notificationsQuery, (snapshot) => {
        const notifications: Notification[] = []
        snapshot.forEach((doc) => {
          notifications.push({
            id: doc.id,
            ...doc.data(),
          } as Notification)
        })
        onNotifications(notifications)
      })

      return unsubscribe
    } catch (error: any) {
      console.error("Error subscribing to notifications:", error)
      return () => {}
    }
  }

  // Create a new notification
  static async createNotification(userId: string, notification: Notification) {
    try {
      const notificationsRef = collection(db, "users", userId, "notifications")
      const docRef = await addDoc(notificationsRef, {
        ...notification,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })

      return { success: true, notificationId: docRef.id }
    } catch (error: any) {
      console.error("Error creating notification:", error)
      return { success: false, error: error.message }
    }
  }

  // Mark notification as read
  static async markAsRead(userId: string, notificationId: string) {
    try {
      const notificationRef = doc(db, "users", userId, "notifications", notificationId)
      await updateDoc(notificationRef, {
        read: true,
        updatedAt: serverTimestamp(),
      })

      return { success: true }
    } catch (error: any) {
      return { success: false, error: error.message }
    }
  }

  // Mark all notifications as read
  static async markAllAsRead(userId: string) {
    try {
      const notificationsQuery = query(collection(db, "users", userId, "notifications"), where("read", "==", false))

      const snapshot = await getDocs(notificationsQuery)
      const batchPromises = snapshot.docs.map((doc) =>
        updateDoc(doc.ref, {
          read: true,
          updatedAt: serverTimestamp(),
        }),
      )

      await Promise.all(batchPromises)
      return { success: true }
    } catch (error: any) {
      return { success: false, error: error.message }
    }
  }

  // Delete a notification
  static async deleteNotification(userId: string, notificationId: string) {
    try {
      const notificationRef = doc(db, "users", userId, "notifications", notificationId)
      await deleteDoc(notificationRef)

      return { success: true }
    } catch (error: any) {
      return { success: false, error: error.message }
    }
  }

  // Get unread count
  static async getUnreadCount(userId: string): Promise<number> {
    try {
      const notificationsQuery = query(collection(db, "users", userId, "notifications"), where("read", "==", false))

      const snapshot = await getDocs(notificationsQuery)
      return snapshot.size
    } catch (error: any) {
      console.error("Error getting unread count:", error)
      return 0
    }
  }

  // Subscribe to unread count
  static subscribeToUnreadCount(userId: string, onUnreadCountChange: (count: number) => void) {
    try {
      const notificationsQuery = query(collection(db, "users", userId, "notifications"), where("read", "==", false))

      const unsubscribe = onSnapshot(notificationsQuery, (snapshot) => {
        onUnreadCountChange(snapshot.size)
      })

      return unsubscribe
    } catch (error: any) {
      console.error("Error subscribing to unread count:", error)
      return () => {}
    }
  }
}
