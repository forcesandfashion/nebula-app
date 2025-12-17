"use client"

import { useState, useEffect, useCallback } from "react"
import type { Notification } from "@/service/notification.service"
import { NotificationService } from "@/service/notification.service"

export function useNotifications(userId: string | null) {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [loading, setLoading] = useState(true)
  const [unreadCount, setUnreadCount] = useState(0)

  useEffect(() => {
    if (!userId) {
      setLoading(false)
      return
    }

    setLoading(true)
    // Subscribe to real-time notifications
    const unsubscribeNotifications = NotificationService.subscribeToNotifications(userId, (notifs) => {
      setNotifications(notifs)
      setLoading(false)
    })

    // Subscribe to unread count
    const unsubscribeUnreadCount = NotificationService.subscribeToUnreadCount(userId, (count) => {
      setUnreadCount(count)
    })

    return () => {
      unsubscribeNotifications()
      unsubscribeUnreadCount()
    }
  }, [userId])

  const markAsRead = useCallback(
    async (notificationId: string) => {
      if (!userId) return
      await NotificationService.markAsRead(userId, notificationId)
    },
    [userId],
  )

  const markAllAsRead = useCallback(async () => {
    if (!userId) return
    await NotificationService.markAllAsRead(userId)
  }, [userId])

  const deleteNotification = useCallback(
    async (notificationId: string) => {
      if (!userId) return
      await NotificationService.deleteNotification(userId, notificationId)
    },
    [userId],
  )

  return {
    notifications,
    loading,
    unreadCount,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  }
}
