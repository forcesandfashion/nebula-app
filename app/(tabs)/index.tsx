"use client"

import Loading from "@/components/common/Loading"
import { Card } from "@/components/ui/Card"
import type {
  FounderOnboardingData,
  InfluencerOnboardingData,
  InvestorOnboardingData,
  MentorOnboardingData,
  OnboardingDataType,
} from "@/types/onboarding"
import { FontAwesome, Ionicons, MaterialCommunityIcons, MaterialIcons } from "@expo/vector-icons"
import { useRouter } from "expo-router"
import { signOut } from "firebase/auth"
import { doc, getDoc } from "firebase/firestore"
import { useEffect, useState } from "react"
import { Alert, RefreshControl, SafeAreaView, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native"
import { auth, db } from "../../config/firebase"
import { HomeHeader } from "@/components/ui/HomeHeader"
import type { UserType } from "@/types/onboarding"
import { determineUserType, getUserTypeConfig } from "@/types/userType"

export default function HomeScreen() {
  const router = useRouter()
  const [userData, setUserData] = useState<OnboardingDataType | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [userType, setUserType] = useState<UserType>(null)
  const user = auth.currentUser

  // Fetch user data from Firestore (same collection as ProfileTabPanel)
  const fetchUserData = async () => {
    if (!user) {
      console.log("No user found")
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      const userDocRef = doc(db, "users", user.uid)
      const docSnap = await getDoc(userDocRef)

      if (docSnap.exists()) {
        const data = docSnap.data() as OnboardingDataType
        console.log("User data fetched:", data)

        setUserData(data)
        const type = determineUserType(data)
        setUserType(type)
      } else {
        console.log("No user document found")
        setUserData(null)
        setUserType(null)
      }
    } catch (error) {
      console.error("Error fetching user data:", error)
      Alert.alert("Error", "Failed to load user data")
      setUserData(null)
      setUserType(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchUserData()
  }, [])

  const onRefresh = async () => {
    setRefreshing(true)
    await fetchUserData()
    setRefreshing(false)
  }

  const handleLogout = async () => {
    Alert.alert("Logout", "Are you sure you want to logout?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          try {
            await signOut(auth)
            router.replace("/login")
          } catch (error) {
            Alert.alert("Error", "Failed to logout. Please try again.")
          }
        },
      },
    ])
  }

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return "Good Morning"
    if (hour < 18) return "Good Afternoon"
    return "Good Evening"
  }

  // Render stats based on user type
  const renderRoleBasedStats = () => {
    if (!userData || !userType) return null

    const config = getUserTypeConfig(userType)
    const color = config?.color || "#3b82f6"

    switch (userType) {
      case "founder":
        const founderData = userData as FounderOnboardingData
        return (
          <View style={styles.statsContainer}>
            <Card style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: `${color}20` }]}>
                <Ionicons name="people-outline" size={24} color={color} />
              </View>
              <Text style={styles.statNumber}>{founderData?.teamMembers?.length || 0}</Text>
              <Text style={styles.statLabel}>Team Members</Text>
            </Card>
            <Card style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: `${color}20` }]}>
                <MaterialIcons name="business-center" size={24} color={color} />
              </View>
              <Text style={styles.statNumber}>{founderData?.companyName ? "✓" : "—"}</Text>
              <Text style={styles.statLabel}>Company</Text>
            </Card>
            <Card style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: `${color}20` }]}>
                <Ionicons name="trending-up-outline" size={24} color={color} />
              </View>
              <Text style={styles.statNumber}>{founderData?.pitchDeckVideo ? "✓" : "—"}</Text>
              <Text style={styles.statLabel}>Pitch Ready</Text>
            </Card>
          </View>
        )

      case "investor":
        const investorData = userData as InvestorOnboardingData
        return (
          <View style={styles.statsContainer}>
            <Card style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: `${color}20` }]}>
                <FontAwesome name="money" size={24} color={color} />
              </View>
              <Text style={styles.statNumber}>{investorData?.trackRecord?.totalInvestments || 0}</Text>
              <Text style={styles.statLabel}>Investments</Text>
            </Card>
            <Card style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: `${color}20` }]}>
                <Ionicons name="exit-outline" size={24} color={color} />
              </View>
              <Text style={styles.statNumber}>{investorData?.trackRecord?.successfulExits || 0}</Text>
              <Text style={styles.statLabel}>Exits</Text>
            </Card>
            <Card style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: `${color}20` }]}>
                <Ionicons name="briefcase-outline" size={24} color={color} />
              </View>
              <Text style={styles.statNumber}>{investorData?.trackRecord?.currentPortfolio || 0}</Text>
              <Text style={styles.statLabel}>Portfolio</Text>
            </Card>
          </View>
        )

      case "mentor":
        const mentorData = userData as MentorOnboardingData
        return (
          <View style={styles.statsContainer}>
            <Card style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: `${color}20` }]}>
                <MaterialCommunityIcons name="account-group" size={24} color={color} />
              </View>
              <Text style={styles.statNumber}>{mentorData?.successStories?.pastMentees || 0}</Text>
              <Text style={styles.statLabel}>Mentees</Text>
            </Card>
            <Card style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: `${color}20` }]}>
                <Ionicons name="time-outline" size={24} color={color} />
              </View>
              <Text style={styles.statNumber}>{mentorData?.professionalBackground?.yearsOfExperience || 0}y</Text>
              <Text style={styles.statLabel}>Experience</Text>
            </Card>
            <Card style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: `${color}20` }]}>
                <Ionicons name="star-outline" size={24} color={color} />
              </View>
              <Text style={styles.statNumber}>₹{mentorData?.charges?.hourlyRate || 0}</Text>
              <Text style={styles.statLabel}>Hourly Rate</Text>
            </Card>
          </View>
        )

      case "influencer":
        const influencerData = userData as InfluencerOnboardingData
        return (
          <View style={styles.statsContainer}>
            <Card style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: `${color}20` }]}>
                <FontAwesome name="users" size={24} color={color} />
              </View>
              <Text style={styles.statNumber}>
                {influencerData?.socialMedia?.totalFollowers
                  ? influencerData.socialMedia.totalFollowers > 1000
                    ? `${(influencerData.socialMedia.totalFollowers / 1000).toFixed(1)}K`
                    : influencerData.socialMedia.totalFollowers
                  : "0"}
              </Text>
              <Text style={styles.statLabel}>Followers</Text>
            </Card>
            <Card style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: `${color}20` }]}>
                <Ionicons name="trending-up-outline" size={24} color={color} />
              </View>
              <Text style={styles.statNumber}>
                {influencerData?.socialMedia?.averageEngagement?.toFixed(1) || "0"}%
              </Text>
              <Text style={styles.statLabel}>Engagement</Text>
            </Card>
            <Card style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: `${color}20` }]}>
                <MaterialIcons name="branding-watermark" size={24} color={color} />
              </View>
              <Text style={styles.statNumber}>{influencerData?.contentPreferences?.pastBrands?.length || 0}</Text>
              <Text style={styles.statLabel}>Brands</Text>
            </Card>
          </View>
        )

      default:
        return null
    }
  }

  // Render profile summary based on user type
  const renderProfileSummary = () => {
    if (!userData || !userType) return null

    const config = getUserTypeConfig(userType)
    const color = config?.color || "#3b82f6"

    switch (userType) {
      case "founder":
        const founderData = userData as FounderOnboardingData
        return (
          <Card style={styles.profileCard}>
            <View style={styles.profileHeader}>
              <View style={[styles.profileIcon, { backgroundColor: `${color}20` }]}>
                <MaterialIcons name="business" size={24} color={color} />
              </View>
              <View style={styles.profileInfo}>
                <Text style={styles.profileTitle}>Founder Profile</Text>
                <Text style={styles.profileSubtitle}>{founderData.companyName || "No company name"}</Text>
              </View>
            </View>

            <View style={styles.profileDetails}>
              <View style={styles.detailRow}>
                <Ionicons name="calendar-outline" size={16} color="#666" />
                <Text style={styles.detailText}>Founded: {founderData.dateOfIncorporation || "Not specified"}</Text>
              </View>
              <View style={styles.detailRow}>
                <MaterialIcons name="description" size={16} color="#666" />
                <Text style={styles.detailText}>Pitch Deck: {founderData.pitchDeckVideo ? "Ready" : "Not ready"}</Text>
              </View>
              <View style={styles.detailRow}>
                <Ionicons name="people-outline" size={16} color="#666" />
                <Text style={styles.detailText}>Team: {founderData.teamMembers?.length || 0} members</Text>
              </View>
            </View>

            <TouchableOpacity
              style={[styles.profileButton, { backgroundColor: color }]}
              onPress={() => router.push("/profile")}
            >
              <Text style={styles.profileButtonText}>View Full Profile</Text>
              <Ionicons name="arrow-forward" size={16} color="#fff" />
            </TouchableOpacity>
          </Card>
        )

      case "investor":
        const investorData = userData as InvestorOnboardingData
        return (
          <Card style={styles.profileCard}>
            <View style={styles.profileHeader}>
              <View style={[styles.profileIcon, { backgroundColor: `${color}20` }]}>
                <FontAwesome name="money" size={24} color={color} />
              </View>
              <View style={styles.profileInfo}>
                <Text style={styles.profileTitle}>Investor Profile</Text>
                <Text style={styles.profileSubtitle}>{investorData.investorType || "Investor"}</Text>
              </View>
            </View>

            <View style={styles.profileDetails}>
              <View style={styles.detailRow}>
                <MaterialIcons name="category" size={16} color="#666" />
                <Text style={styles.detailText}>
                  Focus: {investorData.investmentPreferences?.sectors?.join(", ") || "Various"}
                </Text>
              </View>
              <View style={styles.detailRow}>
                <Ionicons name="cash-outline" size={16} color="#666" />
                <Text style={styles.detailText}>
                  Ticket: ₹{investorData.investmentPreferences?.ticketSize?.min || 0} - ₹
                  {investorData.investmentPreferences?.ticketSize?.max || 0}
                </Text>
              </View>
              <View style={styles.detailRow}>
                <Ionicons name="briefcase-outline" size={16} color="#666" />
                <Text style={styles.detailText}>
                  Portfolio: {investorData.trackRecord?.currentPortfolio || 0} companies
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={[styles.profileButton, { backgroundColor: color }]}
              onPress={() => router.push("/profile")}
            >
              <Text style={styles.profileButtonText}>View Full Profile</Text>
              <Ionicons name="arrow-forward" size={16} color="#fff" />
            </TouchableOpacity>
          </Card>
        )

      case "mentor":
        const mentorData = userData as MentorOnboardingData
        return (
          <Card style={styles.profileCard}>
            <View style={styles.profileHeader}>
              <View style={[styles.profileIcon, { backgroundColor: `${color}20` }]}>
                <MaterialCommunityIcons name="school" size={24} color={color} />
              </View>
              <View style={styles.profileInfo}>
                <Text style={styles.profileTitle}>Mentor Profile</Text>
                <Text style={styles.profileSubtitle}>{mentorData.professionalTitle || "Mentor"}</Text>
              </View>
            </View>

            <View style={styles.profileDetails}>
              <View style={styles.detailRow}>
                <Ionicons name="briefcase-outline" size={16} color="#666" />
                <Text style={styles.detailText}>
                  {mentorData.professionalBackground?.currentPosition || "Position not specified"}
                </Text>
              </View>
              <View style={styles.detailRow}>
                <Ionicons name="time-outline" size={16} color="#666" />
                <Text style={styles.detailText}>
                  Experience: {mentorData.professionalBackground?.yearsOfExperience || 0} years
                </Text>
              </View>
              <View style={styles.detailRow}>
                <Ionicons name="star-outline" size={16} color="#666" />
                <Text style={styles.detailText}>Rate: ₹{mentorData.charges?.hourlyRate || 0}/hour</Text>
              </View>
            </View>

            <TouchableOpacity
              style={[styles.profileButton, { backgroundColor: color }]}
              onPress={() => router.push("/profile")}
            >
              <Text style={styles.profileButtonText}>View Full Profile</Text>
              <Ionicons name="arrow-forward" size={16} color="#fff" />
            </TouchableOpacity>
          </Card>
        )

      case "influencer":
        const influencerData = userData as InfluencerOnboardingData
        return (
          <Card style={styles.profileCard}>
            <View style={styles.profileHeader}>
              <View style={[styles.profileIcon, { backgroundColor: `${color}20` }]}>
                <MaterialCommunityIcons name="account-star" size={24} color={color} />
              </View>
              <View style={styles.profileInfo}>
                <Text style={styles.profileTitle}>Influencer Profile</Text>
                <Text style={styles.profileSubtitle}>{influencerData.stageName || "Influencer"}</Text>
              </View>
            </View>

            <View style={styles.profileDetails}>
              <View style={styles.detailRow}>
                <FontAwesome name="instagram" size={16} color="#666" />
                <Text style={styles.detailText}>
                  Followers: {influencerData.socialMedia?.totalFollowers?.toLocaleString() || 0}
                </Text>
              </View>
              <View style={styles.detailRow}>
                <Ionicons name="trending-up-outline" size={16} color="#666" />
                <Text style={styles.detailText}>
                  Engagement: {influencerData.socialMedia?.averageEngagement?.toFixed(1) || 0}%
                </Text>
              </View>
              <View style={styles.detailRow}>
                <MaterialIcons name="category" size={16} color="#666" />
                <Text style={styles.detailText}>
                  Categories: {influencerData.contentPreferences?.contentCategories?.join(", ") || "Various"}
                </Text>
              </View>
            </View>

            <TouchableOpacity
              style={[styles.profileButton, { backgroundColor: color }]}
              onPress={() => router.push("/profile")}
            >
              <Text style={styles.profileButtonText}>View Full Profile</Text>
              <Ionicons name="arrow-forward" size={16} color="#fff" />
            </TouchableOpacity>
          </Card>
        )

      default:
        return (
          <Card style={styles.profileCard}>
            <View style={styles.profileHeader}>
              <View style={[styles.profileIcon, { backgroundColor: "#6b728020" }]}>
                <Ionicons name="person-outline" size={24} color="#6b7280" />
              </View>
              <View style={styles.profileInfo}>
                <Text style={styles.profileTitle}>Complete Your Profile</Text>
                <Text style={styles.profileSubtitle}>Set up your profile to get started</Text>
              </View>
            </View>

            <TouchableOpacity
              style={[styles.profileButton, { backgroundColor: "#3b82f6" }]}
              onPress={() => router.push("/onboarding")}
            >
              <Text style={styles.profileButtonText}>Complete Onboarding</Text>
              <Ionicons name="arrow-forward" size={16} color="#fff" />
            </TouchableOpacity>
          </Card>
        )
    }
  }

  const getQuickActions = () => {
    const config = getUserTypeConfig(userType)
    const color = config?.color || "#3b82f6"

    const commonActions = [
      {
        icon: "add",
        title: "Connect",
        route: "/connections",
        color,
      },
      {
        icon: "chatbubble",
        title: "Messages",
        route: "/messages",
        color,
      },
      {
        icon: "create",
        title: "Edit Profile",
        route: "/profile",
        color,
      },
    ]

    switch (userType) {
      case "founder":
        return [
          ...commonActions,
          {
            icon: "cash",
            title: "Funding",
            route: "/funding",
            color,
          },
          {
            icon: "search",
            title: "Investors",
            route: "/investors",
            color,
          },
          {
            icon: "school",
            title: "Mentors",
            route: "/mentors",
            color,
          },
        ]
      case "investor":
        return [
          ...commonActions,
          {
            icon: "search",
            title: "Discover",
            route: "/discover",
            color,
          },
          {
            icon: "analytics",
            title: "Portfolio",
            route: "/portfolio",
            color,
          },
          {
            icon: "trending-up",
            title: "Deals",
            route: "/deals",
            color,
          },
        ]
      case "mentor":
        return [
          ...commonActions,
          {
            icon: "people",
            title: "Mentees",
            route: "/mentees",
            color,
          },
          {
            icon: "calendar",
            title: "Sessions",
            route: "/sessions",
            color,
          },
          {
            icon: "book",
            title: "Resources",
            route: "/resources",
            color,
          },
        ]
      case "influencer":
        return [
          ...commonActions,
          {
            icon: "megaphone",
            title: "Campaigns",
            route: "/campaigns",
            color,
          },
          {
            icon: "stats-chart",
            title: "Analytics",
            route: "/analytics",
            color,
          },
          {
            icon: "contract",
            title: "Deals",
            route: "/deals",
            color,
          },
        ]
      default:
        return commonActions
    }
  }

  const renderQuickActions = () => {
    const quickActions = getQuickActions()

    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Quick Actions</Text>
        <View style={styles.actionsGrid}>
          {quickActions.map((action, index) => (
            <TouchableOpacity key={index} style={styles.actionButton} onPress={() => router.push(action.route)}>
              <View style={[styles.actionIcon, { backgroundColor: `${action.color}20` }]}>
                <Ionicons name={action.icon as any} size={24} color={action.color} />
              </View>
              <Text style={styles.actionText}>{action.title}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    )
  }

  const renderProfileCompletion = () => {
    return (
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Profile Completion Status</Text>
        <Card style={styles.profileCard}>
          <View style={styles.profileHeader}>
            <View style={[styles.profileIcon, { backgroundColor: "#6b728020" }]}>
              <Ionicons name="person-outline" size={24} color="#6b7280" />
            </View>
            <View style={styles.profileInfo}>
              <Text style={styles.profileTitle}>Profile Completion</Text>
              <Text style={styles.profileSubtitle}>{userData ? "Complete" : "Incomplete"}</Text>
            </View>
          </View>
        </Card>
      </View>
    )
  }

  if (loading) return <Loading />

  if (!user) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyState}>
          <Ionicons name="log-out-outline" size={48} color="#666" />
          <Text style={styles.emptyStateTitle}>Session Expired</Text>
          <Text style={styles.emptyStateText}>Please login again to access your profile</Text>
          <TouchableOpacity style={styles.emptyStateButton} onPress={() => router.replace("/login")}>
            <Text style={styles.emptyStateButtonText}>Login Again</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={["#6C63FF"]} />}
      >
        <HomeHeader
          userName={userData?.applicantName || user?.email?.split("@")[0] || "User"}
          userType={userType || "User"}
          onLogout={handleLogout}
        />

        {/* Stats */}
        {renderRoleBasedStats()}

        {/* Quick Actions */}
        {renderQuickActions()}

        {/* Profile Completion Status */}
        {renderProfileCompletion()}
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 24,
    backgroundColor: "#FFFFFF",
  },
  headerLeft: {
    flex: 1,
  },
  greeting: {
    fontSize: 14,
    color: "#666",
    marginBottom: 4,
  },
  userName: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1A1A2E",
    marginBottom: 8,
  },
  userTypeContainer: {
    alignSelf: "flex-start",
  },
  logoutButton: {
    padding: 8,
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    marginTop: 20,
    marginBottom: 24,
    gap: 12,
  },
  statCard: {
    flex: 1,
    padding: 16,
    alignItems: "center",
  },
  statIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  statNumber: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1A1A2E",
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: "#666",
    textAlign: "center",
  },
  section: {
    backgroundColor: "#FFFFFF",
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 16,
    padding: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1A1A2E",
    marginBottom: 16,
  },
  actionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    gap: 12,
  },
  actionButton: {
    width: "30%",
    alignItems: "center",
    marginBottom: 12,
  },
  actionIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  actionText: {
    fontSize: 12,
    color: "#333",
    fontWeight: "500",
    textAlign: "center",
  },
  profileCard: {
    padding: 0,
    overflow: "hidden",
  },
  profileHeader: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  profileIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  profileInfo: {
    flex: 1,
  },
  profileTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1A1A2E",
    marginBottom: 4,
  },
  profileSubtitle: {
    fontSize: 14,
    color: "#666",
  },
  profileDetails: {
    padding: 16,
    gap: 12,
  },
  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  detailText: {
    fontSize: 14,
    color: "#666",
    flex: 1,
  },
  profileButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    gap: 8,
  },
  profileButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  activityCard: {
    padding: 16,
  },
  activityItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 12,
  },
  activityIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#f8f9fa",
    justifyContent: "center",
    alignItems: "center",
  },
  activityText: {
    fontSize: 14,
    color: "#666",
    flex: 1,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 40,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#1A1A2E",
    marginTop: 16,
    marginBottom: 8,
    textAlign: "center",
  },
  emptyStateText: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    marginBottom: 24,
    lineHeight: 20,
  },
  emptyStateButton: {
    backgroundColor: "#3b82f6",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
  },
  emptyStateButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
})
