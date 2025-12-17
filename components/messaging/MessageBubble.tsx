import type React from "react"
import { View, Text, StyleSheet } from "react-native"

interface Message {
  id: string
  senderId: string
  receiverId: string
  text: string
  timestamp: any
  read: boolean
  type: "text" | "image" | "file"
  metadata?: {
    fileName?: string
    fileSize?: number
    fileUrl?: string
    thumbnailUrl?: string
  }
}

interface MessageBubbleProps {
  message: Message
  isOwnMessage: boolean
  showAvatar: boolean
  prevMessageSameSender: boolean
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  isOwnMessage,
  showAvatar,
  prevMessageSameSender,
}) => {
  const formatTime = (timestamp: any) => {
    if (!timestamp) return ""
    try {
      const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp)
      return date.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      })
    } catch (error) {
      return ""
    }
  }

  const messageTime = formatTime(message.timestamp)

  return (
    <View
      style={[
        styles.messageRow,
        isOwnMessage ? styles.ownMessageRow : styles.otherMessageRow,
        prevMessageSameSender && styles.compactMessageRow,
      ]}
    >
      {!isOwnMessage && showAvatar && (
        <View style={styles.avatarContainer}>
          <View style={styles.avatarPlaceholder}>
            <Text style={styles.avatarInitial}>{message.senderId.charAt(0).toUpperCase()}</Text>
          </View>
        </View>
      )}

      {!isOwnMessage && !showAvatar && <View style={styles.avatarSpacer} />}

      <View style={[styles.messageBubble, isOwnMessage ? styles.ownMessageBubble : styles.otherMessageBubble]}>
        <Text style={[styles.messageText, isOwnMessage ? styles.ownMessageText : styles.otherMessageText]}>
          {message.text}
        </Text>
        <Text style={[styles.messageTime, isOwnMessage ? styles.ownMessageTime : styles.otherMessageTime]}>
          {messageTime}
        </Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  messageRow: {
    flexDirection: "row",
    marginVertical: 4,
    marginHorizontal: 12,
  },
  ownMessageRow: {
    justifyContent: "flex-end",
  },
  otherMessageRow: {
    justifyContent: "flex-start",
  },
  compactMessageRow: {
    marginVertical: 2,
  },
  avatarContainer: {
    marginRight: 8,
    marginBottom: 8,
  },
  avatarPlaceholder: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#6C63FF",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarInitial: {
    color: "#FFF",
    fontWeight: "600",
    fontSize: 12,
  },
  avatarSpacer: {
    width: 40,
    marginRight: 8,
  },
  messageBubble: {
    maxWidth: "80%",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },
  ownMessageBubble: {
    backgroundColor: "#6C63FF",
  },
  otherMessageBubble: {
    backgroundColor: "#F0F0F0",
  },
  messageText: {
    fontSize: 14,
    lineHeight: 20,
  },
  ownMessageText: {
    color: "#FFF",
  },
  otherMessageText: {
    color: "#333",
  },
  messageTime: {
    fontSize: 11,
    marginTop: 4,
  },
  ownMessageTime: {
    color: "rgba(255, 255, 255, 0.7)",
  },
  otherMessageTime: {
    color: "#999",
  },
})
