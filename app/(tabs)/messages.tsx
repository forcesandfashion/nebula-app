// "use client"

// import React from "react"

// import { ChatHeader } from "@/components/messaging/ChatHeader"
// import { MessageInput } from "@/components/messaging/MessageInput"
// import { MessageBubble } from "@/components/messaging/MessageBubble"
// import { View, FlatList } from "react-native"
// import { useState } from "react"

// const Messages = () => {
//   const [selectedConversation, setSelectedConversation] = useState(null)
//   const [messages, setMessages] = useState([])
//   const [currentUserId, setCurrentUserId] = useState("")
//   const [sendingMessage, setSendingMessage] = useState(false)
//   const messagesEndRef = React.useRef(null)

//   const sendMessage = (message: string) => {
//     // Logic to send message
//     setSendingMessage(true)
//     // Simulate sending message
//     setTimeout(() => {
//       setMessages([...messages, { id: messages.length + 1, senderId: currentUserId, text: message }])
//       setSendingMessage(false)
//     }, 1000)
//   }

//   return (
//     <View style={{ flex: 1 }}>
//       {selectedConversation && (
//         <View style={{ flex: 1 }}>
//           <ChatHeader
//             userName={selectedConversation.participantDetails?.[0]?.fullName || "User"}
//             userRole={selectedConversation.participantDetails?.[0]?.role || "User"}
//             profileImage={selectedConversation.participantDetails?.[0]?.profileImage}
//             onBackPress={() => setSelectedConversation(null)}
//           />

//           <FlatList
//             ref={messagesEndRef}
//             data={messages}
//             renderItem={({ item, index }) => {
//               const isOwnMessage = item.senderId === currentUserId
//               const prevMessage = messages[index + 1]
//               const prevMessageSameSender = prevMessage && prevMessage.senderId === item.senderId
//               const showAvatar = !prevMessageSameSender

//               return (
//                 <MessageBubble
//                   key={item.id}
//                   message={item}
//                   isOwnMessage={isOwnMessage}
//                   showAvatar={showAvatar}
//                   prevMessageSameSender={prevMessageSameSender}
//                 />
//               )
//             }}
//             keyExtractor={(item) => item.id}
//             inverted
//             contentContainerStyle={{ paddingVertical: 12 }}
//             scrollIndicatorInsets={{ right: 1 }}
//           />

//           {/* Message Input */}
//           <MessageInput onSendMessage={sendMessage} isLoading={sendingMessage} placeholder="Type your message..." />
//         </View>
//       )}
//     </View>
//   )
// }

// export default Messages


"use client"

import { ChatHeader } from "@/components/messaging/ChatHeader"
import { MessageBubble } from "@/components/messaging/MessageBubble"
import { MessageInput } from "@/components/messaging/MessageInput"
// import { auth, db } from "@/lib/firebase"; // Make sure you have firebase config
import { auth, db } from "@/config/firebase"
import { onAuthStateChanged } from "firebase/auth"
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc
} from "firebase/firestore"
import React, { useEffect, useRef, useState } from "react"
import {
  ActivityIndicator,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from "react-native"

// Types
interface User {
  id: string
  fullName: string
  role: string
  profileImage?: string
  email: string
}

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

interface Conversation {
  id: string
  participants: string[]
  participantDetails?: User[]
  lastMessage?: string
  lastUpdated: any
}

const Messages = () => {
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null)
  const [messages, setMessages] = useState<Message[]>([])
  const [connections, setConnections] = useState<User[]>([])
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [sendingMessage, setSendingMessage] = useState(false)
  const [conversationsLoading, setConversationsLoading] = useState(true)
  const flatListRef = useRef<FlatList<Message>>(null)

  // Fetch current user
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
      if (user) {
        try {
          // Fetch user details from Firestore
          const userDoc = await getDoc(doc(db, "users", user.uid))
          if (userDoc.exists()) {
            const userData = userDoc.data() as User
            setCurrentUser({ ...userData, id: user.uid })
            fetchConnections(user.uid)
          }
        } catch (error) {
          console.error("Error fetching user data:", error)
        }
      } else {
        setCurrentUser(null)
      }
      setLoading(false)
    })

    return () => unsubscribeAuth()
  }, [])

  // Fetch user connections
  const fetchConnections = async (userId: string) => {
    try {
      setConversationsLoading(true)
      
      // Fetch all users except current user (or implement your connections logic)
      const usersRef = collection(db, "users")
      const usersSnapshot = await getDocs(usersRef)
      
      const allUsers = usersSnapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() } as User))
        .filter(user => user.id !== userId) // Filter out current user
      
      setConnections(allUsers)
      setConversationsLoading(false)
    } catch (error) {
      console.error("Error fetching connections:", error)
      setConversationsLoading(false)
    }
  }

  // Start or select a conversation
  const startConversation = async (otherUser: User) => {
    if (!currentUser) return

    try {
      setLoading(true)
      
      // Generate conversation ID (sorted user IDs to ensure uniqueness)
      const participants = [currentUser.id, otherUser.id].sort()
      const conversationId = participants.join('_')
      
      // Check if conversation exists
      const conversationRef = doc(db, "conversations", conversationId)
      const conversationDoc = await getDoc(conversationRef)
      
      let conversationData: Conversation
      
      if (conversationDoc.exists()) {
        // Existing conversation
        conversationData = {
          id: conversationId,
          ...conversationDoc.data()
        } as Conversation
      } else {
        // Create new conversation
        conversationData = {
          id: conversationId,
          participants: participants,
          participantDetails: [currentUser, otherUser],
          lastUpdated: serverTimestamp(),
          lastMessage: ""
        }
        
        await setDoc(conversationRef, conversationData)
      }
      
      setSelectedConversation(conversationData)
      setLoading(false)
    } catch (error) {
      console.error("Error starting conversation:", error)
      setLoading(false)
    }
  }

  // Listen to messages for selected conversation
  useEffect(() => {
    if (!selectedConversation) return

    const messagesRef = collection(db, "conversations", selectedConversation.id, "messages")
    const messagesQuery = query(messagesRef, orderBy("timestamp", "desc"))

    const unsubscribe = onSnapshot(messagesQuery, (snapshot) => {
      const messagesList: Message[] = []
      snapshot.forEach((doc) => {
        messagesList.push({
          id: doc.id,
          ...doc.data()
        } as Message)
      })
      setMessages(messagesList)
    })

    return () => unsubscribe()
  }, [selectedConversation])

  // Send message
  const sendMessage = async (messageText: string) => {
    if (!selectedConversation || !currentUser || !messageText.trim()) return

    try {
      setSendingMessage(true)
      
      const messageData: Omit<Message, 'id'> = {
        senderId: currentUser.id,
        receiverId: selectedConversation.participants.find(id => id !== currentUser.id) || "",
        text: messageText.trim(),
        timestamp: serverTimestamp(),
        read: false,
        type: "text"
      }

      // Add message to subcollection
      const messagesRef = collection(db, "conversations", selectedConversation.id, "messages")
      await addDoc(messagesRef, messageData)

      // Update conversation last message and timestamp
      const conversationRef = doc(db, "conversations", selectedConversation.id)
      await setDoc(conversationRef, {
        lastMessage: messageText.trim(),
        lastUpdated: serverTimestamp()
      }, { merge: true })

      setSendingMessage(false)
    } catch (error) {
      console.error("Error sending message:", error)
      setSendingMessage(false)
    }
  }

  // Send image
  const sendImage = async (imageUri: string) => {
    if (!selectedConversation || !currentUser) return

    try {
      // In real app, upload image to Firebase Storage first
      // Then send the download URL
      const messageData: Omit<Message, 'id'> = {
        senderId: currentUser.id,
        receiverId: selectedConversation.participants.find(id => id !== currentUser.id) || "",
        text: "", // Image caption can be empty or added later
        timestamp: serverTimestamp(),
        read: false,
        type: "image",
        metadata: {
          fileUrl: imageUri // This should be Firebase Storage URL
        }
      }

      const messagesRef = collection(db, "conversations", selectedConversation.id, "messages")
      await addDoc(messagesRef, messageData)
    } catch (error) {
      console.error("Error sending image:", error)
    }
  }

  // Render connection item
  const renderConnectionItem = ({ item }: { item: User }) => (
    <TouchableOpacity 
      style={styles.connectionItem}
      onPress={() => startConversation(item)}
    >
      <View style={styles.avatarContainer}>
        {item.profileImage ? (
          <Image source={{ uri: item.profileImage }} style={styles.avatar} />
        ) : (
          <View style={styles.avatarPlaceholder}>
            <Text style={styles.avatarInitial}>
              {item.fullName.charAt(0).toUpperCase()}
            </Text>
          </View>
        )}
      </View>
      <View style={styles.connectionInfo}>
        <Text style={styles.connectionName}>{item.fullName}</Text>
        <Text style={styles.connectionRole}>{item.role}</Text>
      </View>
    </TouchableOpacity>
  )

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#6C63FF" />
      </View>
    )
  }

  if (!currentUser) {
    return (
      <View style={styles.centered}>
        <Text>Please log in to use messaging</Text>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      {selectedConversation ? (
        <View style={{ flex: 1 }}>
          <ChatHeader
            userName={selectedConversation.participantDetails?.[0]?.fullName || "User"}
            userRole={selectedConversation.participantDetails?.[0]?.role || "User"}
            profileImage={selectedConversation.participantDetails?.[0]?.profileImage}
            onBackPress={() => setSelectedConversation(null)}
          />

          <FlatList
            ref={flatListRef}
            data={messages}
            renderItem={({ item, index }) => {
              const isOwnMessage = item.senderId === currentUser.id
              const nextMessage = messages[index + 1] // Since list is inverted
              const nextMessageSameSender = nextMessage && nextMessage.senderId === item.senderId
              const showAvatar = !nextMessageSameSender

              return (
                <MessageBubble
                  key={item.id}
                  message={item}
                  isOwnMessage={isOwnMessage}
                  showAvatar={showAvatar}
                  prevMessageSameSender={nextMessageSameSender}
                />
              )
            }}
            keyExtractor={(item) => item.id}
            inverted
            contentContainerStyle={{ paddingVertical: 12, flexGrow: 1 }}
            scrollIndicatorInsets={{ right: 1 }}
            onContentSizeChange={() => flatListRef.current?.scrollToOffset({ offset: 0, animated: false })}
          />

          <MessageInput 
            onSendMessage={sendMessage} 
            onSendImage={sendImage}
            isLoading={sendingMessage} 
            placeholder="Type your message..." 
          />
        </View>
      ) : (
        <View style={styles.connectionsContainer}>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>Messages</Text>
            <Text style={styles.headerSubtitle}>Select a connection to chat</Text>
          </View>
          
          {conversationsLoading ? (
            <View style={styles.centered}>
              <ActivityIndicator size="small" color="#6C63FF" />
              <Text style={styles.loadingText}>Loading connections...</Text>
            </View>
          ) : connections.length > 0 ? (
            <FlatList
              data={connections}
              renderItem={renderConnectionItem}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.connectionsList}
              showsVerticalScrollIndicator={false}
            />
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>No connections found</Text>
              <Text style={styles.emptyStateSubtext}>
                Connect with other users to start messaging
              </Text>
            </View>
          )}
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  connectionsContainer: {
    flex: 1,
  },
  header: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1A1A2E",
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: "#666",
  },
  connectionsList: {
    padding: 12,
  },
  connectionItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    marginBottom: 8,
    backgroundColor: "#F8F9FA",
    borderRadius: 12,
  },
  avatarContainer: {
    marginRight: 12,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  avatarPlaceholder: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "#6C63FF",
    justifyContent: "center",
    alignItems: "center",
  },
  avatarInitial: {
    color: "#FFF",
    fontSize: 20,
    fontWeight: "bold",
  },
  connectionInfo: {
    flex: 1,
  },
  connectionName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1A1A2E",
    marginBottom: 2,
  },
  connectionRole: {
    fontSize: 14,
    color: "#666",
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 40,
  },
  emptyStateText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#1A1A2E",
    marginBottom: 8,
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    lineHeight: 20,
  },
  loadingText: {
    marginTop: 8,
    color: "#666",
  },
})

export default Messages