import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  SafeAreaView,
  Image,
  Modal,
  TextInput,
 
} from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  collection,
  query,
  where,
  onSnapshot,
  doc,
  updateDoc,
  addDoc,
  serverTimestamp,
  getDocs,
  getDoc,
} from 'firebase/firestore';
import { db, auth } from '@/config/firebase';
import { useAuth } from '@/hooks/useAuth';
import Loading from '@/components/common/Loading';

// Types
type InvestmentStatus = 'pending' | 'accepted' | 'rejected' | 'completed' | 'cancelled';
type PaymentMethod = 'bank_transfer' | 'crypto' | 'upi' | 'card';
type UserRole = 'Founder' | 'Mentor' | 'Investor' | 'Influencer' | 'admin';

interface InvestmentOffer {
  id: string;
  investorId: string;
  investorName: string;
  investorEmail: string;
  investorProfileImage?: string;
  startupId: string;
  startupName: string;
  startupEmail: string;
  investmentAmount: number;
  equity?: number;
  description: string;
  status: InvestmentStatus;
  createdAt: any;
  updatedAt: any;
  message?: string;
}

interface InvestmentTransaction {
  id: string;
  offerId: string;
  investorId: string;
  investorName: string;
  startupId: string;
  startupName: string;
  amount: number;
  netAmount: number;
  platformFee: number;
  currency: string;
  paymentMethod: PaymentMethod;
  status: 'pending' | 'completed' | 'failed';
  transactionHash?: string;
  platformAddress: string;
  createdAt: any;
}

interface WithdrawalRequest {
  id: string;
  startupId: string;
  startupName: string;
  transactionId: string;
  amount: number;
  bankAccount: {
    accountNumber: string;
    accountHolder: string;
    bankName: string;
    ifscCode: string;
  };
  status: 'pending' | 'approved' | 'rejected' | 'processed';
  adminNotes?: string;
  createdAt: any;
  processedAt?: any;
}

export default function InvestmentScreen() {
  const router = useRouter();
  const { user, profile } = useAuth();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'offers' | 'transactions' | 'withdrawals'>('offers');
  
  // Data states
  const [offers, setOffers] = useState<InvestmentOffer[]>([]);
  const [transactions, setTransactions] = useState<InvestmentTransaction[]>([]);
  const [withdrawalRequests, setWithdrawalRequests] = useState<WithdrawalRequest[]>([]);
  const [startups, setStartups] = useState<any[]>([]); // For investor to browse startups
  
  // Modal states
  const [showCreateOffer, setShowCreateOffer] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showWithdrawalModal, setShowWithdrawalModal] = useState(false);
  const [selectedOffer, setSelectedOffer] = useState<InvestmentOffer | null>(null);
  const [selectedTransaction, setSelectedTransaction] = useState<InvestmentTransaction | null>(null);
  
  // Form states
  const [offerForm, setOfferForm] = useState({
    startupId: '',
    investmentAmount: '',
    equity: '',
    description: '',
    message: '',
  });
  
  const [paymentForm, setPaymentForm] = useState({
    paymentMethod: 'bank_transfer' as PaymentMethod,
    transactionId: '',
    notes: '',
  });
  
  const [withdrawalForm, setWithdrawalForm] = useState({
    accountNumber: '',
    accountHolder: '',
    bankName: '',
    ifscCode: '',
  });

  // Fetch data based on user role
  useEffect(() => {
    if (!user || !profile) return;
    
    fetchAllData();
    
    // Set up real-time listeners
    const unsubscribe = setupRealTimeListeners();
    
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [user, profile]);

  const fetchAllData = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      if (profile?.role === 'investor') {
        await Promise.all([
          fetchInvestorOffers(),
          fetchInvestorTransactions(),
          fetchAllStartups(),
        ]);
      } else if (profile?.role === 'founder') {
        await Promise.all([
          fetchStartupOffers(),
          fetchStartupTransactions(),
          fetchWithdrawalRequests(),
        ]);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      Alert.alert('Error', 'Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  const setupRealTimeListeners = () => {
    if (!user) return;

    const offersQuery = query(
      collection(db, 'investmentOffers'),
      where(profile?.role === 'investor' ? 'investorId' : 'startupId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(offersQuery, (snapshot) => {
      const offersList: InvestmentOffer[] = [];
      snapshot.forEach((doc) => {
        offersList.push({ id: doc.id, ...doc.data() } as InvestmentOffer);
      });
      setOffers(offersList);
    });

    return unsubscribe;
  };

  const fetchInvestorOffers = async () => {
    if (!user) return;

    const offersQuery = query(
      collection(db, 'investmentOffers'),
      where('investorId', '==', user.uid)
    );

    const snapshot = await getDocs(offersQuery);
    const offersList: InvestmentOffer[] = [];
    snapshot.forEach((doc) => {
      offersList.push({ id: doc.id, ...doc.data() } as InvestmentOffer);
    });
    setOffers(offersList);
  };

  const fetchStartupOffers = async () => {
    if (!user) return;

    const offersQuery = query(
      collection(db, 'investmentOffers'),
      where('startupId', '==', user.uid)
    );

    const snapshot = await getDocs(offersQuery);
    const offersList: InvestmentOffer[] = [];
    snapshot.forEach((doc) => {
      offersList.push({ id: doc.id, ...doc.data() } as InvestmentOffer);
    });
    setOffers(offersList);
  };

  const fetchInvestorTransactions = async () => {
    if (!user) return;

    const txQuery = query(
      collection(db, 'investmentTransactions'),
      where('investorId', '==', user.uid)
    );

    const snapshot = await getDocs(txQuery);
    const txList: InvestmentTransaction[] = [];
    snapshot.forEach((doc) => {
      txList.push({ id: doc.id, ...doc.data() } as InvestmentTransaction);
    });
    setTransactions(txList);
  };

  const fetchStartupTransactions = async () => {
    if (!user) return;

    const txQuery = query(
      collection(db, 'investmentTransactions'),
      where('startupId', '==', user.uid)
    );

    const snapshot = await getDocs(txQuery);
    const txList: InvestmentTransaction[] = [];
    snapshot.forEach((doc) => {
      txList.push({ id: doc.id, ...doc.data() } as InvestmentTransaction);
    });
    setTransactions(txList);
  };

  const fetchWithdrawalRequests = async () => {
    if (!user) return;

    const withdrawalQuery = query(
      collection(db, 'withdrawalRequests'),
      where('startupId', '==', user.uid)
    );

    const snapshot = await getDocs(withdrawalQuery);
    const requests: WithdrawalRequest[] = [];
    snapshot.forEach((doc) => {
      requests.push({ id: doc.id, ...doc.data() } as WithdrawalRequest);
    });
    setWithdrawalRequests(requests);
  };

  const fetchAllStartups = async () => {
    const startupsQuery = query(
      collection(db, 'users'),
      where('role', '==', 'founder')
    );

    const snapshot = await getDocs(startupsQuery);
    const startupsList: any[] = [];
    snapshot.forEach((doc) => {
      if (doc.id !== user?.uid) {
        startupsList.push({
          id: doc.id,
          ...doc.data(),
        });
      }
    });
    setStartups(startupsList);
  };

  const handleCreateOffer = async () => {
    if (!user || !offerForm.startupId || !offerForm.investmentAmount || !offerForm.description) {
      Alert.alert('Error', 'Please fill all required fields');
      return;
    }

    try {
      // Get startup details
      const startupDoc = await getDoc(doc(db, 'users', offerForm.startupId));
      const startupData = startupDoc.data();

      if (!startupData) {
        Alert.alert('Error', 'Startup not found');
        return;
      }

      // Create offer
      const newOffer = {
        investorId: user.uid,
        investorName: profile?.displayName || 'Investor',
        investorEmail: user.email || '',
        investorProfileImage: profile?.photoURL,
        startupId: offerForm.startupId,
        startupName: startupData.displayName || startupData.fullName || 'Startup',
        startupEmail: startupData.email || '',
        investmentAmount: parseFloat(offerForm.investmentAmount),
        equity: offerForm.equity ? parseFloat(offerForm.equity) : undefined,
        description: offerForm.description,
        message: offerForm.message || '',
        status: 'pending' as InvestmentStatus,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      await addDoc(collection(db, 'investmentOffers'), newOffer);

      // Reset form
      setOfferForm({
        startupId: '',
        investmentAmount: '',
        equity: '',
        description: '',
        message: '',
      });
      setShowCreateOffer(false);

      Alert.alert('Success', 'Investment offer sent successfully!');
    } catch (error) {
      console.error('Error creating offer:', error);
      Alert.alert('Error', 'Failed to send offer');
    }
  };

  const handleAcceptOffer = async (offerId: string) => {
    try {
      await updateDoc(doc(db, 'investmentOffers', offerId), {
        status: 'accepted',
        updatedAt: serverTimestamp(),
      });
      Alert.alert('Success', 'Offer accepted!');
    } catch (error) {
      console.error('Error accepting offer:', error);
      Alert.alert('Error', 'Failed to accept offer');
    }
  };

  const handleRejectOffer = async (offerId: string) => {
    Alert.alert(
      'Reject Offer',
      'Are you sure you want to reject this offer?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reject',
          style: 'destructive',
          onPress: async () => {
            try {
              await updateDoc(doc(db, 'investmentOffers', offerId), {
                status: 'rejected',
                updatedAt: serverTimestamp(),
              });
              Alert.alert('Success', 'Offer rejected');
            } catch (error) {
              console.error('Error rejecting offer:', error);
              Alert.alert('Error', 'Failed to reject offer');
            }
          },
        },
      ]
    );
  };

  const handleCancelOffer = async (offerId: string) => {
    Alert.alert(
      'Cancel Offer',
      'Are you sure you want to cancel this offer?',
      [
        { text: 'No', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            try {
              await updateDoc(doc(db, 'investmentOffers', offerId), {
                status: 'cancelled',
                updatedAt: serverTimestamp(),
              });
              Alert.alert('Success', 'Offer cancelled');
            } catch (error) {
              console.error('Error cancelling offer:', error);
              Alert.alert('Error', 'Failed to cancel offer');
            }
          },
        },
      ]
    );
  };

  const handleSendPayment = async () => {
    if (!selectedOffer || !paymentForm.paymentMethod) {
      Alert.alert('Error', 'Please select payment method');
      return;
    }

    try {
      const platformFee = selectedOffer.investmentAmount * 0.05; // 5% platform fee
      const netAmount = selectedOffer.investmentAmount - platformFee;

      const transaction = {
        offerId: selectedOffer.id,
        investorId: selectedOffer.investorId,
        investorName: selectedOffer.investorName,
        startupId: selectedOffer.startupId,
        startupName: selectedOffer.startupName,
        amount: selectedOffer.investmentAmount,
        netAmount,
        platformFee,
        currency: 'INR',
        paymentMethod: paymentForm.paymentMethod,
        status: 'completed' as const,
        transactionHash: paymentForm.transactionId || undefined,
        platformAddress: '0x9ef9ce645febb8bd92431ecf963eb731ba8824c1', // Platform wallet
        notes: paymentForm.notes || undefined,
        createdAt: serverTimestamp(),
      };

      await addDoc(collection(db, 'investmentTransactions'), transaction);

      // Update offer status to completed
      await updateDoc(doc(db, 'investmentOffers', selectedOffer.id), {
        status: 'completed',
        updatedAt: serverTimestamp(),
      });

      // Reset forms
      setPaymentForm({
        paymentMethod: 'bank_transfer',
        transactionId: '',
        notes: '',
      });
      setSelectedOffer(null);
      setShowPaymentModal(false);

      Alert.alert('Success', 'Payment sent successfully! The startup can now request withdrawal.');
    } catch (error) {
      console.error('Error sending payment:', error);
      Alert.alert('Error', 'Failed to send payment');
    }
  };

  const handleWithdrawalRequest = async () => {
    if (!selectedTransaction || !withdrawalForm.accountNumber || !withdrawalForm.accountHolder || !withdrawalForm.bankName || !withdrawalForm.ifscCode) {
      Alert.alert('Error', 'Please fill all bank details');
      return;
    }

    try {
      const withdrawalRequest = {
        startupId: user?.uid,
        startupName: profile?.displayName || 'Startup',
        transactionId: selectedTransaction.id,
        amount: selectedTransaction.netAmount,
        bankAccount: withdrawalForm,
        status: 'pending' as const,
        createdAt: serverTimestamp(),
      };

      await addDoc(collection(db, 'withdrawalRequests'), withdrawalRequest);

      // Reset form
      setWithdrawalForm({
        accountNumber: '',
        accountHolder: '',
        bankName: '',
        ifscCode: '',
      });
      setSelectedTransaction(null);
      setShowWithdrawalModal(false);

      Alert.alert('Success', 'Withdrawal request submitted successfully!');
    } catch (error) {
      console.error('Error creating withdrawal request:', error);
      Alert.alert('Error', 'Failed to submit withdrawal request');
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchAllData();
    setRefreshing(false);
  };

  const formatDate = (timestamp: any) => {
    if (!timestamp) return 'N/A';
    try {
      const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch (error) {
      return 'N/A';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return '#FBBF24';
      case 'accepted':
        return '#10B981';
      case 'rejected':
        return '#EF4444';
      case 'completed':
        return '#3B82F6';
      case 'cancelled':
        return '#6B7280';
      default:
        return '#6B7280';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending':
        return 'Pending';
      case 'accepted':
        return 'Accepted';
      case 'rejected':
        return 'Rejected';
      case 'completed':
        return 'Completed';
      case 'cancelled':
        return 'Cancelled';
      default:
        return status;
    }
  };

  const getPaymentMethodText = (method: PaymentMethod) => {
    switch (method) {
      case 'bank_transfer':
        return 'Bank Transfer';
      case 'crypto':
        return 'Crypto';
      case 'upi':
        return 'UPI';
      case 'card':
        return 'Card';
      default:
        return method;
    }
  };

  // Render functions based on user role
  const renderInvestorOffers = () => {
    const pendingOffers = offers.filter(o => o.status === 'pending');
    const otherOffers = offers.filter(o => o.status !== 'pending');

    return (
      <ScrollView style={styles.content}>
        {/* Create Offer Button */}
        {!showCreateOffer && (
          <TouchableOpacity
            style={styles.createButton}
            onPress={() => setShowCreateOffer(true)}
          >
            <Ionicons name="add-circle" size={24} color="#FFFFFF" />
            <Text style={styles.createButtonText}>Create New Offer</Text>
          </TouchableOpacity>
        )}

        {/* Create Offer Form */}
        {showCreateOffer && (
          <View style={styles.formCard}>
            <View style={styles.formHeader}>
              <Text style={styles.formTitle}>Create Investment Offer</Text>
              <TouchableOpacity onPress={() => setShowCreateOffer(false)}>
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Select Startup</Text>
              <View style={styles.dropdown}>
                <Text style={styles.dropdownText}>
                  {offerForm.startupId 
                    ? startups.find(s => s.id === offerForm.startupId)?.displayName || 'Select startup'
                    : 'Select startup'
                  }
                </Text>
                <Ionicons name="chevron-down" size={20} color="#666" />
              </View>
              {startups.map(startup => (
                <TouchableOpacity
                  key={startup.id}
                  style={styles.dropdownItem}
                  onPress={() => setOfferForm({...offerForm, startupId: startup.id})}
                >
                  <View style={styles.startupInfo}>
                    {startup.photoURL ? (
                      <Image source={{ uri: startup.photoURL }} style={styles.avatarSmall} />
                    ) : (
                      <View style={styles.avatarPlaceholderSmall}>
                        <Text style={styles.avatarInitialSmall}>
                          {startup.displayName?.charAt(0) || 'S'}
                        </Text>
                      </View>
                    )}
                    <View>
                      <Text style={styles.startupName}>{startup.displayName}</Text>
                      <Text style={styles.startupEmail}>{startup.email}</Text>
                    </View>
                  </View>
                  {offerForm.startupId === startup.id && (
                    <Ionicons name="checkmark" size={20} color="#10B981" />
                  )}
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Investment Amount (₹)*</Text>
              <TextInput
                style={styles.input}
                value={offerForm.investmentAmount}
                onChangeText={(value) => setOfferForm({...offerForm, investmentAmount: value})}
                placeholder="Enter amount"
                keyboardType="numeric"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Equity Percentage (%)</Text>
              <TextInput
                style={styles.input}
                value={offerForm.equity}
                onChangeText={(value) => setOfferForm({...offerForm, equity: value})}
                placeholder="Optional"
                keyboardType="numeric"
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Description*</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={offerForm.description}
                onChangeText={(value) => setOfferForm({...offerForm, description: value})}
                placeholder="Describe your investment offer..."
                multiline
                numberOfLines={4}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Message (Optional)</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                value={offerForm.message}
                onChangeText={(value) => setOfferForm({...offerForm, message: value})}
                placeholder="Add a personal message..."
                multiline
                numberOfLines={2}
              />
            </View>

            <TouchableOpacity
              style={styles.submitButton}
              onPress={handleCreateOffer}
            >
              <Text style={styles.submitButtonText}>Send Offer</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Pending Offers */}
        {pendingOffers.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Pending Offers</Text>
            {pendingOffers.map(offer => (
              <View key={offer.id} style={styles.offerCard}>
                <View style={styles.offerHeader}>
                  <View style={styles.offerUserInfo}>
                    {offer.startupName && (
                      <Text style={styles.offerUserName}>{offer.startupName}</Text>
                    )}
                    <Text style={styles.offerUserEmail}>{offer.startupEmail}</Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: getStatusColor(offer.status) }]}>
                    <Text style={styles.statusText}>{getStatusText(offer.status)}</Text>
                  </View>
                </View>

                <View style={styles.offerDetails}>
                  <View style={styles.amountRow}>
                    <Text style={styles.amountLabel}>Amount:</Text>
                    <Text style={styles.amountValue}>{formatCurrency(offer.investmentAmount)}</Text>
                  </View>
                  {offer.equity && (
                    <View style={styles.amountRow}>
                      <Text style={styles.amountLabel}>Equity:</Text>
                      <Text style={styles.amountValue}>{offer.equity}%</Text>
                    </View>
                  )}
                </View>

                {offer.description && (
                  <View style={styles.descriptionContainer}>
                    <Text style={styles.descriptionLabel}>Description:</Text>
                    <Text style={styles.descriptionText}>{offer.description}</Text>
                  </View>
                )}

                <View style={styles.offerActions}>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.cancelButton]}
                    onPress={() => handleCancelOffer(offer.id)}
                  >
                    <Text style={styles.cancelButtonText}>Cancel Offer</Text>
                  </TouchableOpacity>
                </View>

                <Text style={styles.offerDate}>Sent: {formatDate(offer.createdAt)}</Text>
              </View>
            ))}
          </>
        )}

        {/* Other Offers */}
        {otherOffers.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Other Offers</Text>
            {otherOffers.map(offer => (
              <View key={offer.id} style={styles.offerCard}>
                <View style={styles.offerHeader}>
                  <View style={styles.offerUserInfo}>
                    {offer.startupName && (
                      <Text style={styles.offerUserName}>{offer.startupName}</Text>
                    )}
                    <Text style={styles.offerUserEmail}>{offer.startupEmail}</Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: getStatusColor(offer.status) }]}>
                    <Text style={styles.statusText}>{getStatusText(offer.status)}</Text>
                  </View>
                </View>

                <View style={styles.offerDetails}>
                  <View style={styles.amountRow}>
                    <Text style={styles.amountLabel}>Amount:</Text>
                    <Text style={styles.amountValue}>{formatCurrency(offer.investmentAmount)}</Text>
                  </View>
                  {offer.equity && (
                    <View style={styles.amountRow}>
                      <Text style={styles.amountLabel}>Equity:</Text>
                      <Text style={styles.amountValue}>{offer.equity}%</Text>
                    </View>
                  )}
                </View>

                <View style={styles.offerActions}>
                  {offer.status === 'accepted' && (
                    <TouchableOpacity
                      style={[styles.actionButton, styles.payButton]}
                      onPress={() => {
                        setSelectedOffer(offer);
                        setShowPaymentModal(true);
                      }}
                    >
                      <Ionicons name="cash-outline" size={18} color="#FFFFFF" />
                      <Text style={styles.payButtonText}>Make Payment</Text>
                    </TouchableOpacity>
                  )}
                </View>

                <Text style={styles.offerDate}>Updated: {formatDate(offer.updatedAt)}</Text>
              </View>
            ))}
          </>
        )}
      </ScrollView>
    );
  };

  const renderFounderOffers = () => {
    const pendingOffers = offers.filter(o => o.status === 'pending');
    const otherOffers = offers.filter(o => o.status !== 'pending');

    return (
      <ScrollView style={styles.content}>
        {/* Pending Offers */}
        {pendingOffers.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>New Investment Offers</Text>
            {pendingOffers.map(offer => (
              <View key={offer.id} style={styles.offerCard}>
                <View style={styles.offerHeader}>
                  <View style={styles.offerUserInfo}>
                    <View style={styles.userAvatarContainer}>
                      {offer.investorProfileImage ? (
                        <Image source={{ uri: offer.investorProfileImage }} style={styles.avatar} />
                      ) : (
                        <View style={styles.avatarPlaceholder}>
                          <Text style={styles.avatarInitial}>
                            {offer.investorName?.charAt(0) || 'I'}
                          </Text>
                        </View>
                      )}
                    </View>
                    <View>
                      <Text style={styles.offerUserName}>{offer.investorName}</Text>
                      <Text style={styles.offerUserEmail}>{offer.investorEmail}</Text>
                    </View>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: getStatusColor(offer.status) }]}>
                    <Text style={styles.statusText}>{getStatusText(offer.status)}</Text>
                  </View>
                </View>

                <View style={styles.offerDetails}>
                  <View style={styles.amountRow}>
                    <Text style={styles.amountLabel}>Amount Offered:</Text>
                    <Text style={styles.amountValue}>{formatCurrency(offer.investmentAmount)}</Text>
                  </View>
                  {offer.equity && (
                    <View style={styles.amountRow}>
                      <Text style={styles.amountLabel}>Equity Requested:</Text>
                      <Text style={styles.amountValue}>{offer.equity}%</Text>
                    </View>
                  )}
                </View>

                {offer.description && (
                  <View style={styles.descriptionContainer}>
                    <Text style={styles.descriptionLabel}>Offer Description:</Text>
                    <Text style={styles.descriptionText}>{offer.description}</Text>
                  </View>
                )}

                {offer.message && (
                  <View style={styles.messageContainer}>
                    <Text style={styles.messageLabel}>Message from Investor:</Text>
                    <Text style={styles.messageText}>{offer.message}</Text>
                  </View>
                )}

                <View style={styles.offerActions}>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.acceptButton]}
                    onPress={() => handleAcceptOffer(offer.id)}
                  >
                    <Ionicons name="checkmark" size={18} color="#FFFFFF" />
                    <Text style={styles.acceptButtonText}>Accept</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.rejectButton]}
                    onPress={() => handleRejectOffer(offer.id)}
                  >
                    <Ionicons name="close" size={18} color="#FFFFFF" />
                    <Text style={styles.rejectButtonText}>Reject</Text>
                  </TouchableOpacity>
                </View>

                <Text style={styles.offerDate}>Received: {formatDate(offer.createdAt)}</Text>
              </View>
            ))}
          </>
        )}

        {/* Other Offers */}
        {otherOffers.length > 0 && (
          <>
            <Text style={styles.sectionTitle}>Offer History</Text>
            {otherOffers.map(offer => (
              <View key={offer.id} style={styles.offerCard}>
                <View style={styles.offerHeader}>
                  <View style={styles.offerUserInfo}>
                    <Text style={styles.offerUserName}>{offer.investorName}</Text>
                    <Text style={styles.offerUserEmail}>{offer.investorEmail}</Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: getStatusColor(offer.status) }]}>
                    <Text style={styles.statusText}>{getStatusText(offer.status)}</Text>
                  </View>
                </View>

                <View style={styles.offerDetails}>
                  <View style={styles.amountRow}>
                    <Text style={styles.amountLabel}>Amount:</Text>
                    <Text style={styles.amountValue}>{formatCurrency(offer.investmentAmount)}</Text>
                  </View>
                  {offer.equity && (
                    <View style={styles.amountRow}>
                      <Text style={styles.amountLabel}>Equity:</Text>
                      <Text style={styles.amountValue}>{offer.equity}%</Text>
                    </View>
                  )}
                </View>

                <Text style={styles.offerDate}>
                  {offer.status === 'accepted' ? 'Accepted' : 'Rejected'}: {formatDate(offer.updatedAt)}
                </Text>
              </View>
            ))}
          </>
        )}
      </ScrollView>
    );
  };

  const renderTransactions = () => {
    return (
      <ScrollView style={styles.content}>
        {transactions.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="cash-outline" size={48} color="#CCC" />
            <Text style={styles.emptyStateText}>No transactions yet</Text>
          </View>
        ) : (
          transactions.map(transaction => (
            <View key={transaction.id} style={styles.transactionCard}>
              <View style={styles.transactionHeader}>
                <View>
                  <Text style={styles.transactionTitle}>
                    {profile?.role === 'investor' ? 'To: ' : 'From: '}
                    {profile?.role === 'investor' ? transaction.startupName : transaction.investorName}
                  </Text>
                  <Text style={styles.transactionId}>ID: {transaction.id.substring(0, 8)}...</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: '#10B981' }]}>
                  <Text style={styles.statusText}>Completed</Text>
                </View>
              </View>

              <View style={styles.transactionDetails}>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Amount:</Text>
                  <Text style={styles.detailValue}>{formatCurrency(transaction.amount)}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Platform Fee (5%):</Text>
                  <Text style={styles.detailValue}>-{formatCurrency(transaction.platformFee)}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Net Amount:</Text>
                  <Text style={[styles.detailValue, styles.netAmount]}>
                    {formatCurrency(transaction.netAmount)}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Payment Method:</Text>
                  <Text style={styles.detailValue}>{getPaymentMethodText(transaction.paymentMethod)}</Text>
                </View>
                {transaction.transactionHash && (
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Transaction Hash:</Text>
                    <Text style={[styles.detailValue, styles.hashText]}>{transaction.transactionHash.substring(0, 16)}...</Text>
                  </View>
                )}
              </View>

              {profile?.role === 'founder' && transaction.status === 'completed' && (
                <TouchableOpacity
                  style={styles.withdrawalButton}
                  onPress={() => {
                    setSelectedTransaction(transaction);
                    setShowWithdrawalModal(true);
                  }}
                >
                  <Text style={styles.withdrawalButtonText}>Request Withdrawal</Text>
                </TouchableOpacity>
              )}

              <Text style={styles.transactionDate}>{formatDate(transaction.createdAt)}</Text>
            </View>
          ))
        )}
      </ScrollView>
    );
  };

  const renderWithdrawals = () => {
    return (
      <ScrollView style={styles.content}>
        {withdrawalRequests.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="wallet-outline" size={48} color="#CCC" />
            <Text style={styles.emptyStateText}>No withdrawal requests yet</Text>
          </View>
        ) : (
          withdrawalRequests.map(request => (
            <View key={request.id} style={styles.withdrawalCard}>
              <View style={styles.withdrawalHeader}>
                <Text style={styles.withdrawalTitle}>Withdrawal Request</Text>
                <View style={[
                  styles.statusBadge,
                  { backgroundColor: 
                    request.status === 'processed' ? '#10B981' :
                    request.status === 'approved' ? '#3B82F6' :
                    request.status === 'rejected' ? '#EF4444' :
                    '#FBBF24'
                  }
                ]}>
                  <Text style={styles.statusText}>
                    {request.status.charAt(0).toUpperCase() + request.status.slice(1)}
                  </Text>
                </View>
              </View>

              <View style={styles.withdrawalDetails}>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Amount:</Text>
                  <Text style={styles.detailValue}>{formatCurrency(request.amount)}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Bank:</Text>
                  <Text style={styles.detailValue}>{request.bankAccount.bankName}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Account Holder:</Text>
                  <Text style={styles.detailValue}>{request.bankAccount.accountHolder}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Account Number:</Text>
                  <Text style={styles.detailValue}>{request.bankAccount.accountNumber}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>IFSC Code:</Text>
                  <Text style={styles.detailValue}>{request.bankAccount.ifscCode}</Text>
                </View>
              </View>

              {request.adminNotes && (
                <View style={styles.notesContainer}>
                  <Text style={styles.notesLabel}>Admin Notes:</Text>
                  <Text style={styles.notesText}>{request.adminNotes}</Text>
                </View>
              )}

              <Text style={styles.withdrawalDate}>
                Requested: {formatDate(request.createdAt)}
                {request.processedAt && ` • Processed: ${formatDate(request.processedAt)}`}
              </Text>
            </View>
          ))
        )}
      </ScrollView>
    );
  };

  if (loading) {
    return <Loading />;
  }

  if (!user || !profile) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyState}>
          <Ionicons name="log-out-outline" size={48} color="#666" />
          <Text style={styles.emptyStateTitle}>Session Expired</Text>
          <Text style={styles.emptyStateText}>
            Please login again to access investment features
          </Text>
          <TouchableOpacity
            style={styles.emptyStateButton}
            onPress={() => router.replace('/login')}
          >
            <Text style={styles.emptyStateButtonText}>Login Again</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Investments</Text>
        <Text style={styles.subtitle}>
          {profile.role === 'investor' 
            ? 'Manage your investment offers and payments' 
            : 'Manage investment offers and withdrawals'}
        </Text>
      </View>

      {/* Tabs */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'offers' && styles.activeTab]}
          onPress={() => setActiveTab('offers')}
        >
          <Ionicons 
            name={profile.role === 'investor' ? 'paper-plane-outline' : 'mail-outline'} 
            size={20} 
            color={activeTab === 'offers' ? '#6C63FF' : '#666'} 
          />
          <Text style={[styles.tabText, activeTab === 'offers' && styles.activeTabText]}>
            {profile.role === 'investor' ? 'My Offers' : 'Offers'} ({offers.filter(o => o.status === 'pending').length})
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.tab, activeTab === 'transactions' && styles.activeTab]}
          onPress={() => setActiveTab('transactions')}
        >
          <Ionicons 
            name="cash-outline" 
            size={20} 
            color={activeTab === 'transactions' ? '#6C63FF' : '#666'} 
          />
          <Text style={[styles.tabText, activeTab === 'transactions' && styles.activeTabText]}>
            Transactions ({transactions.length})
          </Text>
        </TouchableOpacity>
        
        {profile.role === 'founder' && (
          <TouchableOpacity
            style={[styles.tab, activeTab === 'withdrawals' && styles.activeTab]}
            onPress={() => setActiveTab('withdrawals')}
          >
            <Ionicons 
              name="wallet-outline" 
              size={20} 
              color={activeTab === 'withdrawals' ? '#6C63FF' : '#666'} 
            />
            <Text style={[styles.tabText, activeTab === 'withdrawals' && styles.activeTabText]}>
              Withdrawals ({withdrawalRequests.length})
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Content */}
      <View style={styles.contentContainer}>
        {activeTab === 'offers' && (
          profile.role === 'investor' ? renderInvestorOffers() : renderFounderOffers()
        )}
        {activeTab === 'transactions' && renderTransactions()}
        {activeTab === 'withdrawals' && renderWithdrawals()}
      </View>

      {/* Payment Modal */}
      <Modal
        visible={showPaymentModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => {
          setShowPaymentModal(false);
          setSelectedOffer(null);
          setPaymentForm({
            paymentMethod: 'bank_transfer',
            transactionId: '',
            notes: '',
          });
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Make Payment</Text>
              <TouchableOpacity onPress={() => setShowPaymentModal(false)}>
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>

            {selectedOffer && (
              <View style={styles.modalSection}>
                <Text style={styles.modalLabel}>Payment Details</Text>
                <View style={styles.paymentDetails}>
                  <View style={styles.paymentRow}>
                    <Text style={styles.paymentLabel}>Amount:</Text>
                    <Text style={styles.paymentValue}>{formatCurrency(selectedOffer.investmentAmount)}</Text>
                  </View>
                  <View style={styles.paymentRow}>
                    <Text style={styles.paymentLabel}>Platform Fee (5%):</Text>
                    <Text style={styles.paymentValue}>-{formatCurrency(selectedOffer.investmentAmount * 0.05)}</Text>
                  </View>
                  <View style={styles.paymentRow}>
                    <Text style={styles.paymentLabel}>Startup Receives:</Text>
                    <Text style={styles.paymentValue}>{formatCurrency(selectedOffer.investmentAmount * 0.95)}</Text>
                  </View>
                  <View style={styles.paymentRow}>
                    <Text style={styles.paymentLabel}>To Startup:</Text>
                    <Text style={styles.paymentValue}>{selectedOffer.startupName}</Text>
                  </View>
                </View>
              </View>
            )}

            <View style={styles.modalSection}>
              <Text style={styles.modalLabel}>Payment Method</Text>
              <View style={styles.paymentMethods}>
                {['bank_transfer', 'crypto', 'upi', 'card'].map(method => (
                  <TouchableOpacity
                    key={method}
                    style={[
                      styles.paymentMethod,
                      paymentForm.paymentMethod === method && styles.selectedPaymentMethod,
                    ]}
                    onPress={() => setPaymentForm({...paymentForm, paymentMethod: method as PaymentMethod})}
                  >
                    <Ionicons 
                      name={
                        method === 'bank_transfer' ? 'home-outline' :
                        method === 'crypto' ? 'wallet-outline' :
                        method === 'upi' ? 'phone-portrait-outline' :
                        'card-outline'
                      } 
                      size={24} 
                      color={paymentForm.paymentMethod === method ? '#6C63FF' : '#666'} 
                    />
                    <Text style={[
                      styles.paymentMethodText,
                      paymentForm.paymentMethod === method && styles.selectedPaymentMethodText,
                    ]}>
                      {getPaymentMethodText(method as PaymentMethod)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.modalSection}>
              <Text style={styles.modalLabel}>Transaction ID (Optional)</Text>
              <TextInput
                style={styles.modalInput}
                value={paymentForm.transactionId}
                onChangeText={(value) => setPaymentForm({...paymentForm, transactionId: value})}
                placeholder="Enter transaction ID or hash"
              />
            </View>

            <View style={styles.modalSection}>
              <Text style={styles.modalLabel}>Notes (Optional)</Text>
              <TextInput
                style={[styles.modalInput, styles.modalTextArea]}
                value={paymentForm.notes}
                onChangeText={(value) => setPaymentForm({...paymentForm, notes: value})}
                placeholder="Add any notes"
                multiline
                numberOfLines={2}
              />
            </View>

            <View style={styles.modalInfo}>
              <Ionicons name="information-circle-outline" size={20} color="#6C63FF" />
              <Text style={styles.modalInfoText}>
                Payment will be sent to Nebula's secure platform wallet. The startup can withdraw funds after verification.
              </Text>
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelModalButton]}
                onPress={() => setShowPaymentModal(false)}
              >
                <Text style={styles.cancelModalButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.confirmModalButton]}
                onPress={handleSendPayment}
              >
                <Ionicons name="checkmark" size={20} color="#FFFFFF" />
                <Text style={styles.confirmModalButtonText}>Confirm Payment</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Withdrawal Modal */}
      <Modal
        visible={showWithdrawalModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => {
          setShowWithdrawalModal(false);
          setSelectedTransaction(null);
          setWithdrawalForm({
            accountNumber: '',
            accountHolder: '',
            bankName: '',
            ifscCode: '',
          });
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Request Withdrawal</Text>
              <TouchableOpacity onPress={() => setShowWithdrawalModal(false)}>
                <Ionicons name="close" size={24} color="#666" />
              </TouchableOpacity>
            </View>

            {selectedTransaction && (
              <View style={styles.modalSection}>
                <Text style={styles.modalLabel}>Withdrawal Amount</Text>
                <Text style={styles.withdrawalAmount}>{formatCurrency(selectedTransaction.netAmount)}</Text>
                <Text style={styles.withdrawalNote}>
                  (After 5% platform fee deduction)
                </Text>
              </View>
            )}

            <View style={styles.modalSection}>
              <Text style={styles.modalLabel}>Bank Details</Text>
              <TextInput
                style={styles.modalInput}
                value={withdrawalForm.bankName}
                onChangeText={(value) => setWithdrawalForm({...withdrawalForm, bankName: value})}
                placeholder="Bank Name"
              />
              <TextInput
                style={styles.modalInput}
                value={withdrawalForm.accountHolder}
                onChangeText={(value) => setWithdrawalForm({...withdrawalForm, accountHolder: value})}
                placeholder="Account Holder Name"
              />
              <TextInput
                style={styles.modalInput}
                value={withdrawalForm.accountNumber}
                onChangeText={(value) => setWithdrawalForm({...withdrawalForm, accountNumber: value})}
                placeholder="Account Number"
                keyboardType="numeric"
              />
              <TextInput
                style={styles.modalInput}
                value={withdrawalForm.ifscCode}
                onChangeText={(value) => setWithdrawalForm({...withdrawalForm, ifscCode: value})}
                placeholder="IFSC Code"
                autoCapitalize="characters"
              />
            </View>

            <View style={styles.modalInfo}>
              <Ionicons name="time-outline" size={20} color="#F59E0B" />
              <Text style={styles.modalInfoText}>
                Withdrawal requests are processed within 3-5 business days.
              </Text>
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelModalButton]}
                onPress={() => setShowWithdrawalModal(false)}
              >
                <Text style={styles.cancelModalButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.confirmModalButton]}
                onPress={handleWithdrawalRequest}
              >
                <Ionicons name="checkmark" size={20} color="#FFFFFF" />
                <Text style={styles.confirmModalButtonText}>Submit Request</Text>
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
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    gap: 8,
  },
  activeTab: {
    backgroundColor: '#6C63FF10',
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  activeTabText: {
    color: '#6C63FF',
  },
  contentContainer: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  createButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#6C63FF',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    marginBottom: 20,
    gap: 10,
  },
  createButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  formHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  formTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1A1A2E',
  },
  formGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
    marginBottom: 8,
  },
  dropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8F9FA',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  dropdownText: {
    fontSize: 16,
    color: '#333',
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 16,
    backgroundColor: '#F8F9FA',
    marginTop: 8,
    borderRadius: 8,
  },
  startupInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarSmall: {
    width: 36,
    height: 36,
    borderRadius: 18,
  },
  avatarPlaceholderSmall: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#6C63FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarInitialSmall: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  startupName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
  },
  startupEmail: {
    fontSize: 12,
    color: '#666',
  },
  input: {
    backgroundColor: '#F8F9FA',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#333',
  },
  textArea: {
    minHeight: 100,
    textAlignVertical: 'top',
  },
  submitButton: {
    backgroundColor: '#6C63FF',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1A1A2E',
    marginBottom: 16,
    marginTop: 8,
  },
  offerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  offerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  offerUserInfo: {
    flex: 1,
  },
  userAvatarContainer: {
    marginBottom: 8,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  avatarPlaceholder: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#6C63FF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarInitial: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  offerUserName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A2E',
    marginBottom: 4,
  },
  offerUserEmail: {
    fontSize: 14,
    color: '#666',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  offerDetails: {
    marginBottom: 16,
  },
  amountRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  amountLabel: {
    fontSize: 14,
    color: '#666',
  },
  amountValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1A1A2E',
  },
  descriptionContainer: {
    marginBottom: 16,
  },
  descriptionLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
    marginBottom: 4,
  },
  descriptionText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 20,
  },
  messageContainer: {
    backgroundColor: '#F0F9FF',
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  messageLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#0369A1',
    marginBottom: 4,
  },
  messageText: {
    fontSize: 14,
    color: '#0C4A6E',
    fontStyle: 'italic',
  },
  offerActions: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 8,
    gap: 8,
  },
  acceptButton: {
    backgroundColor: '#10B981',
  },
  rejectButton: {
    backgroundColor: '#EF4444',
  },
  cancelButton: {
    backgroundColor: '#F8F9FA',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  payButton: {
    backgroundColor: '#6C63FF',
  },
  acceptButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  rejectButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  cancelButtonText: {
    color: '#666',
    fontSize: 14,
    fontWeight: '600',
  },
  payButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  offerDate: {
    fontSize: 12,
    color: '#999',
    textAlign: 'right',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#999',
    marginTop: 16,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1A1A2E',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyStateButton: {
    backgroundColor: '#6C63FF',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 24,
  },
  emptyStateButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  transactionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  transactionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  transactionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A2E',
    marginBottom: 4,
  },
  transactionId: {
    fontSize: 12,
    color: '#666',
  },
  transactionDetails: {
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
  },
  netAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#10B981',
  },
  hashText: {
    fontFamily: 'monospace',
    fontSize: 12,
  },
  withdrawalButton: {
    backgroundColor: '#3B82F6',
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  withdrawalButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  transactionDate: {
    fontSize: 12,
    color: '#999',
    textAlign: 'right',
  },
  withdrawalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  withdrawalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  withdrawalTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A2E',
  },
  withdrawalDetails: {
    marginBottom: 16,
  },
  notesContainer: {
    backgroundColor: '#F8F9FA',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  notesLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#666',
    marginBottom: 4,
  },
  notesText: {
    fontSize: 14,
    color: '#333',
  },
  withdrawalDate: {
    fontSize: 12,
    color: '#999',
    textAlign: 'right',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1A1A2E',
  },
  modalSection: {
    marginBottom: 24,
  },
  modalLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#666',
    marginBottom: 12,
  },
  paymentDetails: {
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
  },
  paymentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  paymentLabel: {
    fontSize: 14,
    color: '#666',
  },
  paymentValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  paymentMethods: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  paymentMethod: {
    flex: 1,
    minWidth: '45%',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#E0E0E0',
    backgroundColor: '#F8F9FA',
    gap: 8,
  },
  selectedPaymentMethod: {
    borderColor: '#6C63FF',
    backgroundColor: '#6C63FF10',
  },
  paymentMethodText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#666',
  },
  selectedPaymentMethodText: {
    color: '#6C63FF',
  },
  modalInput: {
    backgroundColor: '#F8F9FA',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: '#333',
    marginBottom: 12,
  },
  modalTextArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  modalInfo: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#F0F9FF',
    padding: 12,
    borderRadius: 8,
    marginBottom: 24,
    gap: 8,
  },
  modalInfoText: {
    flex: 1,
    fontSize: 14,
    color: '#0369A1',
    lineHeight: 20,
  },
  withdrawalAmount: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1A1A2E',
    textAlign: 'center',
    marginBottom: 4,
  },
  withdrawalNote: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    marginBottom: 16,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
  },
  modalButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelModalButton: {
    backgroundColor: '#F8F9FA',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  confirmModalButton: {
    backgroundColor: '#6C63FF',
    flexDirection: 'row',
    gap: 8,
  },
  cancelModalButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  confirmModalButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});