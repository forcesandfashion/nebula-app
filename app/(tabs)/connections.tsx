"use client"

import Loading from '@/components/common/Loading';
import { ConnectionStatus, UserCard } from '@/components/connections/UserCard';
import { auth, db } from '@/config/firebase';
import { OnboardingDataType, UserType } from '@/types/onboarding';
import { determineUserType } from '@/types/userType';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where
} from 'firebase/firestore';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  FlatList,
  Image,
  Modal,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

const { width } = Dimensions.get('window');

// Types
export type ConnectionRequestStatus = 'pending' | 'accepted' | 'rejected' | 'blocked';

export interface ConnectionRequest {
  id: string;
  senderId: string;
  receiverId: string;
  message?: string;
  status: ConnectionRequestStatus;
  createdAt: any;
  updatedAt: any;
  senderDetails?: UserDetails;
  receiverDetails?: UserDetails;
}

export interface UserDetails {
  uid: string;
  applicantName: string;
  email: string;
  userType: UserType;
  profilePicture?: string;
  companyName?: string;
  stageName?: string;
  professionalTitle?: string;
  investorType?: string;
  summary?: string;
  role?: string;
  bio?: string;
  location?: string;
}

type TabType = 'discover' | 'connections' | 'pending' | 'sent';

export default function ConnectionsScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<TabType>('discover');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Data states
  const [allUsers, setAllUsers] = useState<UserDetails[]>([]);
  const [connections, setConnections] = useState<UserDetails[]>([]);
  const [pendingRequests, setPendingRequests] = useState<ConnectionRequest[]>([]);
  const [sentRequests, setSentRequests] = useState<ConnectionRequest[]>([]);
  
  // Modal states
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserDetails | null>(null);
  const [requestMessage, setRequestMessage] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentUserDetails, setCurrentUserDetails] = useState<UserDetails | null>(null);

  const currentUser = auth.currentUser;

  // Helper function to create user summary
  const getSummary = useCallback((data: OnboardingDataType, userType: UserType): string => {
    switch (userType) {
      case 'founder':
        return data.companyName 
          ? `Founder at ${data.companyName}${data.industry ? ` • ${data.industry}` : ''}`
          : 'Startup Founder';
      case 'investor':
        const investorData = data as any;
        return investorData.investorType 
          ? `${investorData.investorType} Investor${investorData.investmentPreferences?.sectors ? ` • ${investorData.investmentPreferences.sectors[0]}` : ''}`
          : 'Investor';
      case 'mentor':
        const mentorData = data as any;
        return mentorData.professionalTitle 
          ? `${mentorData.professionalTitle} • Mentor`
          : 'Mentor';
      case 'influencer':
        const influencerData = data as any;
        return influencerData.stageName 
          ? `Influencer • ${influencerData.stageName}`
          : 'Influencer';
      default:
        return data.bio || 'Looking to connect';
    }
  }, []);

  // Fetch current user details
  const fetchCurrentUserDetails = useCallback(async () => {
    if (!currentUser) return;

    try {
      const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
      if (userDoc.exists()) {
        const data = userDoc.data() as OnboardingDataType;
        const userType = determineUserType(data);
        setCurrentUserDetails({
          uid: currentUser.uid,
          applicantName: data.applicantName || 'User',
          email: data.contactDetails?.email || '',
          userType,
          profilePicture: data.profilePicture,
          companyName: data.companyName,
          stageName: (data as any).stageName,
          professionalTitle: (data as any).professionalTitle,
          investorType: (data as any).investorType,
          summary: getSummary(data, userType),
          role: data.role,
          bio: data.bio,
          location: data.location,
        });
      }
    } catch (error) {
      console.error('Error fetching current user:', error);
    }
  }, [currentUser, getSummary]);

  // Real-time listeners setup
  useEffect(() => {
    if (!currentUser) return;

    fetchCurrentUserDetails();

    // Real-time listener for all users
    const usersRef = collection(db, 'users');
    const usersQuery = query(usersRef, orderBy('applicantName'));
    const usersUnsubscribe = onSnapshot(usersQuery, (snapshot) => {
      const usersList: UserDetails[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data() as OnboardingDataType;
        if (doc.id !== currentUser.uid) {
          const userType = determineUserType(data);
          usersList.push({
            uid: doc.id,
            applicantName: data.applicantName || 'Unknown User',
            email: data.contactDetails?.email || 'No email',
            userType,
            profilePicture: data.profilePicture,
            companyName: data.companyName,
            stageName: (data as any).stageName,
            professionalTitle: (data as any).professionalTitle,
            investorType: (data as any).investorType,
            summary: getSummary(data, userType),
            role: data.role,
            bio: data.bio,
            location: data.location,
          });
        }
      });
      setAllUsers(usersList);
      setLoading(false);
    });

    // Real-time listener for connection requests
    const requestsRef = collection(db, 'connectionRequests');
    
    // Pending requests (received)
    const pendingQuery = query(
      requestsRef,
      where('receiverId', '==', currentUser.uid),
      where('status', '==', 'pending'),
      orderBy('createdAt', 'desc')
    );
    
    const pendingUnsubscribe = onSnapshot(pendingQuery, async (snapshot) => {
      const requests: ConnectionRequest[] = [];
      
      for (const docSnap of snapshot.docs) {
        const data = docSnap.data();
        const senderDoc = await getDoc(doc(db, 'users', data.senderId));
        
        if (senderDoc.exists()) {
          const senderData = senderDoc.data() as OnboardingDataType;
          const userType = determineUserType(senderData);
          requests.push({
            id: docSnap.id,
            senderId: data.senderId,
            receiverId: data.receiverId,
            message: data.message,
            status: data.status,
            createdAt: data.createdAt,
            updatedAt: data.updatedAt,
            senderDetails: {
              uid: data.senderId,
              applicantName: senderData.applicantName || 'Unknown User',
              email: senderData.contactDetails?.email || 'No email',
              userType,
              profilePicture: senderData.profilePicture,
              companyName: senderData.companyName,
              summary: getSummary(senderData, userType),
              role: senderData.role,
              bio: senderData.bio,
              location: senderData.location,
            },
          });
        }
      }
      
      setPendingRequests(requests);
    });

    // Sent requests
    const sentQuery = query(
      requestsRef,
      where('senderId', '==', currentUser.uid),
      where('status', '==', 'pending'),
      orderBy('createdAt', 'desc')
    );
    
    const sentUnsubscribe = onSnapshot(sentQuery, async (snapshot) => {
      const requests: ConnectionRequest[] = [];
      
      for (const docSnap of snapshot.docs) {
        const data = docSnap.data();
        const receiverDoc = await getDoc(doc(db, 'users', data.receiverId));
        
        if (receiverDoc.exists()) {
          const receiverData = receiverDoc.data() as OnboardingDataType;
          const userType = determineUserType(receiverData);
          requests.push({
            id: docSnap.id,
            senderId: data.senderId,
            receiverId: data.receiverId,
            message: data.message,
            status: data.status,
            createdAt: data.createdAt,
            updatedAt: data.updatedAt,
            receiverDetails: {
              uid: data.receiverId,
              applicantName: receiverData.applicantName || 'Unknown User',
              email: receiverData.contactDetails?.email || 'No email',
              userType,
              profilePicture: receiverData.profilePicture,
              companyName: receiverData.companyName,
              summary: getSummary(receiverData, userType),
              role: receiverData.role,
              bio: receiverData.bio,
              location: receiverData.location,
            },
          });
        }
      }
      
      setSentRequests(requests);
    });

    // Real-time listener for connections (accepted requests)
    const connectionsQuery = query(
      requestsRef,
      where('status', '==', 'accepted'),
      where('senderId', '==', currentUser.uid)
    );
    
    const connectionsUnsubscribe = onSnapshot(connectionsQuery, async (snapshot) => {
      const connectionsList: string[] = [];
      
      snapshot.forEach((doc) => {
        const data = doc.data();
        connectionsList.push(data.receiverId);
      });

      // Also get requests where current user is receiver
      const receivedConnectionsQuery = query(
        requestsRef,
        where('status', '==', 'accepted'),
        where('receiverId', '==', currentUser.uid)
      );
      
      const receivedSnapshot = await getDocs(receivedConnectionsQuery);
      receivedSnapshot.forEach((doc) => {
        const data = doc.data();
        connectionsList.push(data.senderId);
      });

      // Get user details for connected users
      const connectedUsers: UserDetails[] = [];
      for (const userId of [...new Set(connectionsList)]) {
        const userDoc = await getDoc(doc(db, 'users', userId));
        if (userDoc.exists()) {
          const data = userDoc.data() as OnboardingDataType;
          const userType = determineUserType(data);
          connectedUsers.push({
            uid: userId,
            applicantName: data.applicantName || 'Unknown User',
            email: data.contactDetails?.email || 'No email',
            userType,
            profilePicture: data.profilePicture,
            companyName: data.companyName,
            stageName: (data as any).stageName,
            professionalTitle: (data as any).professionalTitle,
            investorType: (data as any).investorType,
            summary: getSummary(data, userType),
            role: data.role,
            bio: data.bio,
            location: data.location,
          });
        }
      }

      setConnections(connectedUsers);
    });

    return () => {
      usersUnsubscribe();
      pendingUnsubscribe();
      sentUnsubscribe();
      connectionsUnsubscribe();
    };
  }, [currentUser, fetchCurrentUserDetails, getSummary]);

  // Send connection request
  const sendConnectionRequest = async () => {
    if (!currentUser || !selectedUser || !currentUserDetails) return;

    setIsProcessing(true);
    try {
      // Check if request already exists
      const requestsRef = collection(db, 'connectionRequests');
      const existingRequestQuery = query(
        requestsRef,
        where('senderId', '==', currentUser.uid),
        where('receiverId', '==', selectedUser.uid),
        where('status', 'in', ['pending', 'accepted'])
      );

      const snapshot = await getDocs(existingRequestQuery);
      if (!snapshot.empty) {
        Alert.alert('Info', 'Connection request already sent or you are already connected');
        return;
      }

      // Create connection request
      const newRequest = {
        senderId: currentUser.uid,
        receiverId: selectedUser.uid,
        message: requestMessage.trim() || undefined,
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      const docRef = await addDoc(collection(db, 'connectionRequests'), newRequest);

      // Create notification for receiver
      await addDoc(collection(db, 'notifications'), {
        userId: selectedUser.uid,
        type: 'connection_request',
        title: 'New Connection Request',
        message: requestMessage.trim() 
          ? `${currentUserDetails.applicantName || 'Someone'}: ${requestMessage.trim()}`
          : `${currentUserDetails.applicantName || 'Someone'} wants to connect with you`,
        data: {
          requestId: docRef.id,
          senderId: currentUser.uid,
          senderName: currentUserDetails.applicantName,
          message: requestMessage.trim(),
        },
        read: false,
        createdAt: serverTimestamp(),
      });

      Alert.alert('Success', 'Connection request sent successfully!');
      setShowRequestModal(false);
      setSelectedUser(null);
      setRequestMessage('');
      
    } catch (error) {
      console.error('Error sending connection request:', error);
      Alert.alert('Error', 'Failed to send connection request');
    } finally {
      setIsProcessing(false);
    }
  };

  // Accept connection request
  const acceptConnectionRequest = async (request: ConnectionRequest) => {
    if (!currentUser || !currentUserDetails) return;

    setIsProcessing(true);
    try {
      const requestRef = doc(db, 'connectionRequests', request.id);
      
      // Update request status
      await updateDoc(requestRef, {
        status: 'accepted',
        updatedAt: serverTimestamp(),
      });

      // Create conversation when connection is accepted
      const conversationId = [currentUser.uid, request.senderId].sort().join('_');
      const conversationRef = doc(db, 'conversations', conversationId);
      const conversationSnap = await getDoc(conversationRef);

      if (!conversationSnap.exists()) {
        // Get both users' details
        const currentUserDoc = await getDoc(doc(db, "users", currentUser.uid));
        const otherUserDoc = await getDoc(doc(db, "users", request.senderId));

        const currentUserData = currentUserDoc.data() as OnboardingDataType;
        const otherUserData = otherUserDoc.data() as OnboardingDataType;

        const conversationData = {
          id: conversationId,
          participants: [currentUser.uid, request.senderId],
          participantDetails: [
            {
              uid: currentUser.uid,
              fullName: currentUserData?.applicantName || "User",
              role: currentUserData?.role || "User",
              profileImage: currentUserData?.profilePicture,
            },
            {
              uid: request.senderId,
              fullName: otherUserData?.applicantName || "User",
              role: otherUserData?.role || "User",
              profileImage: otherUserData?.profilePicture,
            },
          ],
          lastMessage: "",
          lastUpdated: serverTimestamp(),
          createdAt: serverTimestamp(),
        };

        await setDoc(conversationRef, conversationData);
      }

      // Create notification for sender
      await addDoc(collection(db, 'notifications'), {
        userId: request.senderId,
        type: 'connection_accepted',
        title: 'Connection Request Accepted',
        message: `${currentUserDetails.applicantName || 'Someone'} accepted your connection request`,
        data: {
          userId: currentUser.uid,
          userName: currentUserDetails.applicantName,
        },
        read: false,
        createdAt: serverTimestamp(),
      });

      Alert.alert('Success', 'Connection request accepted!');
      
    } catch (error) {
      console.error('Error accepting connection:', error);
      Alert.alert('Error', 'Failed to accept connection request');
    } finally {
      setIsProcessing(false);
    }
  };

  // Reject connection request
  const rejectConnectionRequest = async (request: ConnectionRequest) => {
    setIsProcessing(true);
    try {
      const requestRef = doc(db, 'connectionRequests', request.id);
      await updateDoc(requestRef, {
        status: 'rejected',
        updatedAt: serverTimestamp(),
      });

      Alert.alert('Success', 'Connection request rejected');
    } catch (error) {
      console.error('Error rejecting connection:', error);
      Alert.alert('Error', 'Failed to reject connection request');
    } finally {
      setIsProcessing(false);
    }
  };

  // Cancel sent request
  const cancelSentRequest = async (request: ConnectionRequest) => {
    setIsProcessing(true);
    try {
      await deleteDoc(doc(db, 'connectionRequests', request.id));
      Alert.alert('Success', 'Connection request cancelled');
    } catch (error) {
      console.error('Error cancelling request:', error);
      Alert.alert('Error', 'Failed to cancel connection request');
    } finally {
      setIsProcessing(false);
    }
  };

  // Open chat with connected user
  const openChat = (user: UserDetails) => {
    if (!currentUser) return;
    
    const conversationId = [currentUser.uid, user.uid].sort().join('_');
    router.push({
      pathname: '/messages',
      params: { 
        conversationId,
        userId: user.uid,
        userName: user.applicantName,
        userRole: getRoleDisplayName(user.userType),
        profileImage: user.profilePicture,
      },
    });
  };

  // Get role display name
  const getRoleDisplayName = (userType: UserType): string => {
    const typeMap: Record<UserType, string> = {
      founder: 'Startup Founder',
      investor: 'Investor',
      mentor: 'Mentor',
      influencer: 'Influencer',
    };
    return typeMap[userType] || 'User';
  };

  // Filter users based on current tab and search query
  const getDisplayUsers = useMemo(() => {
    switch (activeTab) {
      case 'discover':
        if (!searchQuery) return allUsers;
        return allUsers.filter(user => 
          user.applicantName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
          user.summary?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          getRoleDisplayName(user.userType).toLowerCase().includes(searchQuery.toLowerCase())
        );
      case 'connections':
        return connections;
      default:
        return [];
    }
  }, [activeTab, allUsers, connections, searchQuery]);

  // Check connection status for a user
  const getConnectionStatus = useCallback((userId: string): ConnectionStatus => {
    // Check if already connected
    const isConnected = connections.some(conn => conn.uid === userId);
    if (isConnected) return 'connected';

    // Check if pending request (user sent request to current user)
    const isPendingReceived = pendingRequests.some(req => req.senderId === userId);
    if (isPendingReceived) return 'pending';

    // Check if pending request (current user sent request to user)
    const isPendingSent = sentRequests.some(req => req.receiverId === userId);
    if (isPendingSent) return 'pending';

    return 'none';
  }, [connections, pendingRequests, sentRequests]);

  // Check if current user sent request to this user
  const isSentRequest = useCallback((userId: string): boolean => {
    return sentRequests.some(req => req.receiverId === userId);
  }, [sentRequests]);

  // Render user card for discover and connections tabs
  const renderUserCard = useCallback((user: UserDetails) => {
    const connectionStatus = getConnectionStatus(user.uid);
    const isConnected = connectionStatus === 'connected';
    
    return (
      <UserCard
        userId={user.uid}
        name={user.applicantName}
        role={getRoleDisplayName(user.userType)}
        email={user.email}
        profileImage={user.profilePicture}
        summary={user.summary}
        connectionStatus={connectionStatus}
        isSender={isSentRequest(user.uid)}
        onConnect={() => {
          setSelectedUser(user);
          setShowRequestModal(true);
        }}
        onAccept={() => {
          const request = pendingRequests.find(r => r.senderId === user.uid);
          if (request) acceptConnectionRequest(request);
        }}
        onReject={() => {
          if (isSentRequest(user.uid)) {
            const request = sentRequests.find(r => r.receiverId === user.uid);
            if (request) cancelSentRequest(request);
          } else {
            const request = pendingRequests.find(r => r.senderId === user.uid);
            if (request) rejectConnectionRequest(request);
          }
        }}
        onMessage={() => openChat(user)}
        showMessageButton={isConnected}
        isLoading={isProcessing}
      />
    );
  }, [getConnectionStatus, isSentRequest, pendingRequests, sentRequests, isProcessing, openChat]);

  // Render pending request item
  const renderPendingRequestItem = useCallback(({ item }: { item: ConnectionRequest }) => (
    <UserCard
      userId={item.senderId}
      name={item.senderDetails?.applicantName || 'Unknown User'}
      role={getRoleDisplayName(item.senderDetails?.userType || 'founder')}
      email={item.senderDetails?.email || 'No email'}
      profileImage={item.senderDetails?.profilePicture}
      summary={item.senderDetails?.summary}
      connectionStatus="pending"
      isSender={false}
      onAccept={() => acceptConnectionRequest(item)}
      onReject={() => rejectConnectionRequest(item)}
      isLoading={isProcessing}
    />
  ), [isProcessing]);

  // Render sent request item
  const renderSentRequestItem = useCallback(({ item }: { item: ConnectionRequest }) => (
    <UserCard
      userId={item.receiverId}
      name={item.receiverDetails?.applicantName || 'Unknown User'}
      role={getRoleDisplayName(item.receiverDetails?.userType || 'founder')}
      email={item.receiverDetails?.email || 'No email'}
      profileImage={item.receiverDetails?.profilePicture}
      summary={item.receiverDetails?.summary}
      connectionStatus="pending"
      isSender={true}
      onReject={() => cancelSentRequest(item)}
      isLoading={isProcessing}
    />
  ), [isProcessing]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    // Refetch current user details
    await fetchCurrentUserDetails();
    // Real-time listeners will automatically update other data
    setTimeout(() => setRefreshing(false), 1000);
  }, [fetchCurrentUserDetails]);

  const getTabData = useMemo(() => {
    switch (activeTab) {
      case 'discover':
        return {
          data: getDisplayUsers,
          renderItem: ({ item }: { item: UserDetails }) => renderUserCard(item),
          emptyMessage: searchQuery ? 'No users found' : 'No users available',
        };
      case 'connections':
        return {
          data: connections,
          renderItem: ({ item }: { item: UserDetails }) => renderUserCard(item),
          emptyMessage: 'No connections yet',
        };
      case 'pending':
        return {
          data: pendingRequests,
          renderItem: renderPendingRequestItem,
          emptyMessage: 'No pending requests',
        };
      case 'sent':
        return {
          data: sentRequests,
          renderItem: renderSentRequestItem,
          emptyMessage: 'No sent requests',
        };
      default:
        return {
          data: [],
          renderItem: () => null,
          emptyMessage: 'No data',
        };
    }
  }, [activeTab, getDisplayUsers, connections, pendingRequests, sentRequests, searchQuery, renderUserCard, renderPendingRequestItem, renderSentRequestItem]);

  const { data, renderItem, emptyMessage } = getTabData;

  if (loading && !refreshing) {
    return <Loading />;
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Connections</Text>
        <Text style={styles.subtitle}>Build your professional network</Text>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Ionicons name="search-outline" size={20} color="#999" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name, email, or role..."
          value={searchQuery}
          onChangeText={setSearchQuery}
          returnKeyType="search"
          placeholderTextColor="#999"
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={20} color="#999" />
          </TouchableOpacity>
        )}
      </View>

      {/* Tabs */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tabsScroll}>
        <View style={styles.tabsContainer}>
          {(['discover', 'connections', 'pending', 'sent'] as TabType[]).map((tab) => (
            <TouchableOpacity
              key={tab}
              style={[styles.tab, activeTab === tab && styles.activeTab]}
              onPress={() => setActiveTab(tab)}
            >
              <Text style={[styles.tabText, activeTab === tab && styles.activeTabText]}>
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
                {tab === 'pending' && pendingRequests.length > 0 && (
                  <Text style={styles.tabCount}> ({pendingRequests.length})</Text>
                )}
                {tab === 'sent' && sentRequests.length > 0 && (
                  <Text style={styles.tabCount}> ({sentRequests.length})</Text>
                )}
                {tab === 'connections' && connections.length > 0 && (
                  <Text style={styles.tabCount}> ({connections.length})</Text>
                )}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>

      {/* Content */}
      <FlatList<UserDetails | ConnectionRequest>
        data={Array.isArray(data) ? data : []}
        renderItem={renderItem as any}
        keyExtractor={(item, index) => {
          if ('id' in item) return item.id;
          if ('uid' in item) return item.uid;
          return index.toString();
        }}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons 
              name={
                activeTab === 'connections' ? 'people-outline' :
                activeTab === 'pending' ? 'mail-outline' :
                activeTab === 'sent' ? 'paper-plane-outline' :
                'search-outline'
              } 
              size={48} 
              color="#CCC" 
            />
            <Text style={styles.emptyStateText}>{emptyMessage}</Text>
            {activeTab === 'discover' && !searchQuery && (
              <Text style={styles.emptyStateSubtext}>
                Start typing in the search bar to find users
              </Text>
            )}
          </View>
        }
        ListFooterComponent={<View style={styles.footer} />}
      />

      {/* Connection Request Modal */}
      <Modal
        visible={showRequestModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => {
          setShowRequestModal(false);
          setSelectedUser(null);
          setRequestMessage('');
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Send Connection Request</Text>
              <TouchableOpacity onPress={() => setShowRequestModal(false)}>
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>

            {selectedUser && (
              <View style={styles.modalUserInfo}>
                <View style={styles.modalAvatar}>
                  {selectedUser.profilePicture ? (
                    <Image 
                      source={{ uri: selectedUser.profilePicture }} 
                      style={styles.avatarImage}
                    />
                  ) : (
                    <View style={styles.modalAvatarPlaceholder}>
                      <Text style={styles.modalAvatarText}>
                        {selectedUser.applicantName.charAt(0).toUpperCase()}
                      </Text>
                    </View>
                  )}
                </View>
                <View style={styles.modalUserDetails}>
                  <Text style={styles.modalUserName}>{selectedUser.applicantName}</Text>
                  <Text style={styles.modalUserRole}>
                    {getRoleDisplayName(selectedUser.userType)}
                  </Text>
                  {selectedUser.summary && (
                    <Text style={styles.modalUserSummary}>{selectedUser.summary}</Text>
                  )}
                </View>
              </View>
            )}

            <View style={styles.messageInputContainer}>
              <Text style={styles.messageLabel}>Add a message (optional)</Text>
              <TextInput
                style={styles.messageInput}
                placeholder="Hi, I'd like to connect with you..."
                value={requestMessage}
                onChangeText={setRequestMessage}
                multiline
                numberOfLines={3}
                maxLength={500}
              />
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelModalButton]}
                onPress={() => {
                  setShowRequestModal(false);
                  setSelectedUser(null);
                  setRequestMessage('');
                }}
              >
                <Text style={styles.cancelModalButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.sendModalButton]}
                onPress={sendConnectionRequest}
                disabled={isProcessing}
              >
                {isProcessing ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <>
                    <Ionicons name="paper-plane-outline" size={18} color="#FFFFFF" />
                    <Text style={styles.sendModalButtonText}>Send Request</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
    backgroundColor: '#FFFFFF',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1A1A2E',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginVertical: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  searchIcon: {
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#333',
  },
  tabsScroll: {
    maxHeight: 60,
  },
  tabsContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
  },
  tab: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  activeTab: {
    backgroundColor: '#6C63FF',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  activeTabText: {
    color: '#FFFFFF',
  },
  tabCount: {
    fontSize: 12,
    opacity: 0.8,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  footer: {
    height: 20,
  },
  emptyState: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyStateText: {
    fontSize: 16,
    color: '#999',
    marginTop: 16,
    textAlign: 'center',
  },
  emptyStateSubtext: {
    fontSize: 14,
    color: '#CCC',
    marginTop: 8,
    textAlign: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 400,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1A1A2E',
  },
  modalUserInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
    padding: 16,
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
  },
  modalAvatar: {
    marginRight: 16,
  },
  avatarImage: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  modalAvatarPlaceholder: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#6C63FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalAvatarText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: 'bold',
  },
  modalUserDetails: {
    flex: 1,
  },
  modalUserName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A2E',
    marginBottom: 4,
  },
  modalUserRole: {
    fontSize: 14,
    color: '#6C63FF',
    marginBottom: 4,
    fontWeight: '500',
  },
  modalUserSummary: {
    fontSize: 12,
    color: '#666',
  },
  messageInputContainer: {
    marginBottom: 24,
  },
  messageLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    fontWeight: '500',
  },
  messageInput: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: '#333',
    textAlignVertical: 'top',
    minHeight: 80,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelModalButton: {
    backgroundColor: '#F8F9FA',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  sendModalButton: {
    backgroundColor: '#6C63FF',
    flexDirection: 'row',
    gap: 8,
  },
  cancelModalButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  sendModalButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});