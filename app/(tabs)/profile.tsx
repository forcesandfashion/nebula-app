// "use client"

// // app/screens/ProfileScreen.tsx
// import { getAuth } from "firebase/auth"
// import { doc, getDoc, updateDoc } from "firebase/firestore"
// import {
//   Award,
//   Banknote,
//   Briefcase,
//   Building,
//   Calendar,
//   Download,
//   ExternalLink,
//   FileText,
//   Mail,
//   Phone,
//   PlayCircle,
//   TrendingUp,
//   User,
//   Users,
// } from "lucide-react-native"
// import { useEffect, useState } from "react"
// import {
//   ActivityIndicator,
//   Alert,
//   Image,
//   Linking,
//   ScrollView,
//   StyleSheet,
//   Text,
//   TouchableOpacity,
//   View,
// } from "react-native"
// import { SafeAreaView } from "react-native-safe-area-context"
// import { db } from "../../config/firebase"
// import { Modal } from "react-native"
// import { ProfileEditForm } from "@/components/profile/ProfileEditForm"
// import type {
//   FounderOnboardingData,
//   InfluencerOnboardingData,
//   InvestorOnboardingData,
//   MentorOnboardingData,
//   OnboardingDataType,
//   UserType,
// } from "@/types/onboarding"

// // Custom Components (You'll need to create these or use a UI library)
// import { Button } from "@/components/ui/Button"
// import { Card } from "@/components/ui/Card"
// import { SectionHeader } from "@/components/ui/SectionHeader"
// import { Badge } from "../../components/ui/Badge"

// const ProfileScreen = () => {
//   const [isLoading, setIsLoading] = useState(true)
//   const [isEditingMode, setIsEditingMode] = useState(false)

//   const [userData, setUserData] = useState<OnboardingDataType | null>(null)
//   const [userType, setUserType] = useState<UserType | null>(null)
//   const auth = getAuth()
//   const user = auth.currentUser

//   // Determine user type based on data structure
//   const determineUserType = (data: any): UserType | null => {
//     if (!data) return null

//     if (data.userType) return data.userType

//     // Fallback logic based on field existence
//     if (data.stageName && data.socialMedia) return "influencer"
//     if (data.professionalTitle && data.mentorshipPreferences) return "mentor"
//     if (data.investorType && data.investmentPreferences) return "investor"
//     if (data.companyName && data.dateOfIncorporation) return "founder"

//     return null
//   }

//   // Fetch user data from Firestore
//   useEffect(() => {
//     const fetchUserData = async () => {
//       if (!user) {
//         console.log("No user found")
//         setIsLoading(false)
//         return
//       }

//       try {
//         setIsLoading(true)
//         const userDocRef = doc(db, "users", user.uid)
//         const docSnap = await getDoc(userDocRef)

//         if (docSnap.exists()) {
//           const data = docSnap.data() as OnboardingDataType
//           console.log("User data fetched:", data)

//           setUserData(data)
//           const type = determineUserType(data)
//           setUserType(type)
//         } else {
//           console.log("No user document found")
//           setUserData(null)
//         }
//       } catch (error) {
//         console.error("Error fetching user data:", error)
//         Alert.alert("Error", "Failed to load profile data")
//         setUserData(null)
//       } finally {
//         setIsLoading(false)
//       }
//     }

//     fetchUserData()
//   }, [user])

//   // Handle file download/opening
//   const handleOpenFile = async (fileUrl: string) => {
//     try {
//       const supported = await Linking.canOpenURL(fileUrl)
//       if (supported) {
//         await Linking.openURL(fileUrl)
//       } else {
//         Alert.alert("Error", "Cannot open this file type")
//       }
//     } catch (error) {
//       console.error("Error opening file:", error)
//       Alert.alert("Error", "Failed to open file")
//     }
//   }

//   // Handle profile editing
//   const handleEditProfile = async (updatedData: any) => {
//     if (!user) return

//     try {
//       const userDocRef = doc(db, "users", user.uid)
//       await updateDoc(userDocRef, updatedData)

//       // Update local state
//       setUserData((prev: any) => ({
//         ...prev,
//         ...updatedData,
//       }))

//       setIsEditingMode(false)
//     } catch (error) {
//       console.error("Error updating profile:", error)
//       throw error
//     }
//   }

//   // Get editable fields based on user type
//   const getEditableFields = () => {
//     switch (userType) {
//       case "founder":
//         return [
//           { key: "applicantName", label: "Name", placeholder: "Your full name" },
//           { key: "companyName", label: "Company Name", placeholder: "Your company" },
//           { key: "summary", label: "About", placeholder: "Tell us about yourself", multiline: true },
//         ]
//       default:
//         return [
//           { key: "applicantName", label: "Name", placeholder: "Your full name" },
//           { key: "summary", label: "Bio", placeholder: "Tell us about yourself", multiline: true },
//         ]
//     }
//   }

//   // Render common sections
//   const renderCommonSections = () => {
//     if (!userData) return null

//     return (
//       <>
//         {/* Basic Information */}
//         <SectionHeader title="Basic Information" icon="user" />
//         <View style={styles.sectionGrid}>
//           <Card style={styles.infoCard}>
//             <View style={styles.cardHeader}>
//               <User size={16} color="#6b7280" />
//               <Text style={styles.cardLabel}>Applicant Name</Text>
//             </View>
//             <Text style={styles.cardValue}>{userData.applicantName || "Not provided"}</Text>
//           </Card>

//           <Card style={styles.infoCard}>
//             <View style={styles.cardHeader}>
//               <Mail size={16} color="#6b7280" />
//               <Text style={styles.cardLabel}>Email</Text>
//             </View>
//             <Text style={styles.cardValue}>{userData.contactDetails?.email || "Not provided"}</Text>
//           </Card>

//           <Card style={styles.infoCard}>
//             <View style={styles.cardHeader}>
//               <Phone size={16} color="#6b7280" />
//               <Text style={styles.cardLabel}>Mobile</Text>
//             </View>
//             <Text style={styles.cardValue}>{userData.contactDetails?.mobile || "Not provided"}</Text>
//           </Card>
//         </View>

//         {/* Identity Information */}
//         <SectionHeader title="Identity Information" icon="file-text" />
//         <View style={styles.sectionGrid}>
//           <Card style={styles.infoCard}>
//             <View style={styles.cardHeader}>
//               <FileText size={16} color="#6b7280" />
//               <Text style={styles.cardLabel}>PAN Number</Text>
//             </View>
//             <Text style={styles.cardValue}>{userData.panNumber || "Not provided"}</Text>
//             {userData.panFile && (
//               <TouchableOpacity style={styles.fileButton} onPress={() => handleOpenFile(userData.panFile!)}>
//                 <Download size={14} color="#3b82f6" />
//                 <Text style={styles.fileButtonText}>View PAN</Text>
//               </TouchableOpacity>
//             )}
//           </Card>

//           <Card style={styles.infoCard}>
//             <View style={styles.cardHeader}>
//               <FileText size={16} color="#6b7280" />
//               <Text style={styles.cardLabel}>Aadhaar Number</Text>
//             </View>
//             <Text style={styles.cardValue}>{userData.aadhaarNumber || "Not provided"}</Text>
//             {userData.aadhaarFile && (
//               <TouchableOpacity style={styles.fileButton} onPress={() => handleOpenFile(userData.aadhaarFile!)}>
//                 <Download size={14} color="#3b82f6" />
//                 <Text style={styles.fileButtonText}>View Aadhaar</Text>
//               </TouchableOpacity>
//             )}
//           </Card>
//         </View>

//         {/* Address Information */}
//         <SectionHeader title="Address Information" icon="map-pin" />
//         <Card style={styles.sectionCard}>
//           <Text style={styles.subsectionTitle}>Correspondence Address</Text>
//           <View style={styles.addressGrid}>
//             <View style={styles.addressField}>
//               <Text style={styles.addressLabel}>City</Text>
//               <Text style={styles.addressValue}>{userData.correspondenceAddress?.city || "Not provided"}</Text>
//             </View>
//             <View style={styles.addressField}>
//               <Text style={styles.addressLabel}>Pincode</Text>
//               <Text style={styles.addressValue}>{userData.correspondenceAddress?.pincode || "Not provided"}</Text>
//             </View>
//             <View style={styles.addressField}>
//               <Text style={styles.addressLabel}>State</Text>
//               <Text style={styles.addressValue}>{userData.correspondenceAddress?.state || "Not provided"}</Text>
//             </View>
//             <View style={styles.addressField}>
//               <Text style={styles.addressLabel}>Country</Text>
//               <Text style={styles.addressValue}>{userData.correspondenceAddress?.country || "Not provided"}</Text>
//             </View>
//           </View>
//         </Card>

//         {/* Bank Details */}
//         <SectionHeader title="Bank Details" icon="banknote" />
//         <View style={styles.sectionGrid}>
//           <Card style={styles.infoCard}>
//             <View style={styles.cardHeader}>
//               <Building size={16} color="#6b7280" />
//               <Text style={styles.cardLabel}>Bank Name</Text>
//             </View>
//             <Text style={styles.cardValue}>{userData.bankName || "Not provided"}</Text>
//           </Card>

//           <Card style={styles.infoCard}>
//             <View style={styles.cardHeader}>
//               <FileText size={16} color="#6b7280" />
//               <Text style={styles.cardLabel}>IFSC Code</Text>
//             </View>
//             <Text style={styles.cardValue}>{userData.ifscCode || "Not provided"}</Text>
//           </Card>

//           <Card style={styles.infoCard}>
//             <View style={styles.cardHeader}>
//               <User size={16} color="#6b7280" />
//               <Text style={styles.cardLabel}>Account Holder</Text>
//             </View>
//             <Text style={styles.cardValue}>{userData.bankAccountName || "Not provided"}</Text>
//           </Card>
//         </View>
//       </>
//     )
//   }

//   // Render founder-specific sections
//   const renderFounderSections = () => {
//     if (!userData || userType !== "founder") return null
//     const data = userData as FounderOnboardingData

//     return (
//       <>
//         {/* Company Details */}
//         <SectionHeader title="Company Details" icon="building" />
//         <View style={styles.sectionGrid}>
//           <Card style={styles.infoCard}>
//             <View style={styles.cardHeader}>
//               <Building size={16} color="#6b7280" />
//               <Text style={styles.cardLabel}>Company Name</Text>
//             </View>
//             <Text style={styles.cardValue}>{data.companyName || "Not provided"}</Text>
//           </Card>

//           <Card style={styles.infoCard}>
//             <View style={styles.cardHeader}>
//               <Calendar size={16} color="#6b7280" />
//               <Text style={styles.cardLabel}>Incorporation Date</Text>
//             </View>
//             <Text style={styles.cardValue}>{data.dateOfIncorporation || "Not provided"}</Text>
//           </Card>

//           <Card style={styles.infoCard}>
//             <View style={styles.cardHeader}>
//               <FileText size={16} color="#6b7280" />
//               <Text style={styles.cardLabel}>GST Number</Text>
//             </View>
//             <Text style={styles.cardValue}>{data.gstNumber || "Not provided"}</Text>
//           </Card>
//         </View>

//         {/* Pitch Deck */}
//         {data.pitchDeckVideo && (
//           <>
//             <SectionHeader title="Pitch Deck" icon="play-circle" />
//             <Card style={styles.sectionCard}>
//               <TouchableOpacity style={styles.pitchDeckContainer} onPress={() => handleOpenFile(data.pitchDeckVideo!)}>
//                 <View style={styles.pitchDeckHeader}>
//                   <PlayCircle size={24} color="#3b82f6" />
//                   <View style={styles.pitchDeckInfo}>
//                     <Text style={styles.pitchDeckTitle}>Pitch Deck Video</Text>
//                     <Text style={styles.pitchDeckSubtitle}>Click to view your pitch deck</Text>
//                   </View>
//                 </View>
//                 {data.pitchDeckDescription && (
//                   <Text style={styles.pitchDeckDescription}>{data.pitchDeckDescription}</Text>
//                 )}
//               </TouchableOpacity>
//             </Card>
//           </>
//         )}

//         {/* Team Members */}
//         {data.teamMembers && data.teamMembers.length > 0 && (
//           <>
//             <SectionHeader title="Team Members" icon="users" />
//             <Card style={styles.sectionCard}>
//               {data.teamMembers.map((member, index) => (
//                 <View key={member.id || index} style={styles.teamMemberItem}>
//                   <View style={styles.teamMemberHeader}>
//                     <View style={styles.teamMemberAvatar}>
//                       <User size={20} color="#ffffff" />
//                     </View>
//                     <View style={styles.teamMemberInfo}>
//                       <Text style={styles.teamMemberName}>{member.name || `Team Member ${index + 1}`}</Text>
//                       <Text style={styles.teamMemberRole}>{member.role || "No role specified"}</Text>
//                     </View>
//                     <Badge
//                       variant={
//                         member.accessLevel === "admin"
//                           ? "default"
//                           : member.accessLevel === "edit"
//                             ? "secondary"
//                             : "outline"
//                       }
//                     >
//                       {member.accessLevel}
//                     </Badge>
//                   </View>
//                   <View style={styles.teamMemberDetails}>
//                     <View style={styles.teamMemberDetail}>
//                       <Mail size={14} color="#6b7280" />
//                       <Text style={styles.teamMemberDetailText}>{member.email || "N/A"}</Text>
//                     </View>
//                     <View style={styles.teamMemberDetail}>
//                       <Phone size={14} color="#6b7280" />
//                       <Text style={styles.teamMemberDetailText}>{member.phone || "N/A"}</Text>
//                     </View>
//                   </View>
//                 </View>
//               ))}
//             </Card>
//           </>
//         )}
//       </>
//     )
//   }

//   // Render investor-specific sections
//   const renderInvestorSections = () => {
//     if (!userData || userType !== "investor") return null
//     const data = userData as InvestorOnboardingData

//     return (
//       <>
//         {/* Investor Details */}
//         <SectionHeader title="Investor Details" icon="trending-up" />
//         <View style={styles.sectionGrid}>
//           <Card style={styles.infoCard}>
//             <View style={styles.cardHeader}>
//               <User size={16} color="#6b7280" />
//               <Text style={styles.cardLabel}>Investor Type</Text>
//             </View>
//             <Text style={styles.cardValue}>{data.investorType || "Not provided"}</Text>
//           </Card>

//           <Card style={styles.infoCard}>
//             <View style={styles.cardHeader}>
//               <Building size={16} color="#6b7280" />
//               <Text style={styles.cardLabel}>Company Name</Text>
//             </View>
//             <Text style={styles.cardValue}>{data.companyName || "Not provided"}</Text>
//           </Card>
//         </View>

//         {/* Investment Preferences */}
//         {data.investmentPreferences && (
//           <>
//             <SectionHeader title="Investment Preferences" icon="briefcase" />
//             <Card style={styles.sectionCard}>
//               <View style={styles.statsGrid}>
//                 {data.investmentPreferences.ticketSize && (
//                   <View style={styles.statCard}>
//                     <Banknote size={24} color="#3b82f6" />
//                     <Text style={styles.statValue}>
//                       ₹{data.investmentPreferences.ticketSize.min} - ₹{data.investmentPreferences.ticketSize.max}
//                     </Text>
//                     <Text style={styles.statLabel}>Ticket Size</Text>
//                   </View>
//                 )}

//                 {data.investmentPreferences.investmentHorizon && (
//                   <View style={styles.statCard}>
//                     <Calendar size={24} color="#10b981" />
//                     <Text style={styles.statValue}>{data.investmentPreferences.investmentHorizon}</Text>
//                     <Text style={styles.statLabel}>Investment Horizon</Text>
//                   </View>
//                 )}
//               </View>

//               {/* Sectors */}
//               {data.investmentPreferences.sectors && (
//                 <View style={styles.tagsSection}>
//                   <Text style={styles.tagsLabel}>Sectors</Text>
//                   <View style={styles.tagsContainer}>
//                     {data.investmentPreferences.sectors.map((sector, index) => (
//                       <Badge key={index} variant="secondary" style={styles.tag}>
//                         {sector}
//                       </Badge>
//                     ))}
//                   </View>
//                 </View>
//               )}

//               {/* Stages */}
//               {data.investmentPreferences.stages && (
//                 <View style={styles.tagsSection}>
//                   <Text style={styles.tagsLabel}>Stages</Text>
//                   <View style={styles.tagsContainer}>
//                     {data.investmentPreferences.stages.map((stage, index) => (
//                       <Badge key={index} variant="outline" style={styles.tag}>
//                         {stage}
//                       </Badge>
//                     ))}
//                   </View>
//                 </View>
//               )}
//             </Card>
//           </>
//         )}

//         {/* Track Record */}
//         {data.trackRecord && (
//           <>
//             <SectionHeader title="Track Record" icon="award" />
//             <Card style={styles.sectionCard}>
//               <View style={styles.statsGrid}>
//                 <View style={styles.statCard}>
//                   <TrendingUp size={24} color="#3b82f6" />
//                   <Text style={styles.statValue}>{data.trackRecord.totalInvestments || 0}</Text>
//                   <Text style={styles.statLabel}>Total Investments</Text>
//                 </View>

//                 <View style={styles.statCard}>
//                   <Award size={24} color="#10b981" />
//                   <Text style={styles.statValue}>{data.trackRecord.successfulExits || 0}</Text>
//                   <Text style={styles.statLabel}>Successful Exits</Text>
//                 </View>

//                 <View style={styles.statCard}>
//                   <Briefcase size={24} color="#8b5cf6" />
//                   <Text style={styles.statValue}>{data.trackRecord.currentPortfolio || 0}</Text>
//                   <Text style={styles.statLabel}>Current Portfolio</Text>
//                 </View>
//               </View>

//               {data.trackRecord.notableInvestments && (
//                 <View style={styles.textSection}>
//                   <Text style={styles.textLabel}>Notable Investments</Text>
//                   <Text style={styles.textValue}>{data.trackRecord.notableInvestments}</Text>
//                 </View>
//               )}
//             </Card>
//           </>
//         )}
//       </>
//     )
//   }

//   // Render mentor-specific sections
//   const renderMentorSections = () => {
//     if (!userData || userType !== "mentor") return null
//     const data = userData as MentorOnboardingData

//     return (
//       <>
//         {/* Professional Details */}
//         <SectionHeader title="Professional Details" icon="briefcase" />
//         <View style={styles.sectionGrid}>
//           <Card style={styles.infoCard}>
//             <View style={styles.cardHeader}>
//               <User size={16} color="#6b7280" />
//               <Text style={styles.cardLabel}>Professional Title</Text>
//             </View>
//             <Text style={styles.cardValue}>{data.professionalTitle || "Not provided"}</Text>
//           </Card>

//           <Card style={styles.infoCard}>
//             <View style={styles.cardHeader}>
//               <Building size={16} color="#6b7280" />
//               <Text style={styles.cardLabel}>Company Name</Text>
//             </View>
//             <Text style={styles.cardValue}>{data.companyName || "Not provided"}</Text>
//           </Card>
//         </View>

//         {/* Professional Background */}
//         {data.professionalBackground && (
//           <>
//             <SectionHeader title="Professional Background" icon="award" />
//             <Card style={styles.sectionCard}>
//               <View style={styles.statsGrid}>
//                 {data.professionalBackground.yearsOfExperience && (
//                   <View style={styles.statCard}>
//                     <Briefcase size={24} color="#3b82f6" />
//                     <Text style={styles.statValue}>{data.professionalBackground.yearsOfExperience} years</Text>
//                     <Text style={styles.statLabel}>Experience</Text>
//                   </View>
//                 )}

//                 {data.professionalBackground.currentPosition && (
//                   <View style={styles.statCard}>
//                     <User size={24} color="#10b981" />
//                     <Text style={styles.statValue}>{data.professionalBackground.currentPosition}</Text>
//                     <Text style={styles.statLabel}>Current Position</Text>
//                   </View>
//                 )}
//               </View>

//               {/* Areas of Expertise */}
//               {data.professionalBackground.areasOfExpertise && (
//                 <View style={styles.tagsSection}>
//                   <Text style={styles.tagsLabel}>Areas of Expertise</Text>
//                   <View style={styles.tagsContainer}>
//                     {data.professionalBackground.areasOfExpertise.map((area, index) => (
//                       <Badge key={index} variant="secondary" style={styles.tag}>
//                         {area}
//                       </Badge>
//                     ))}
//                   </View>
//                 </View>
//               )}

//               {/* Educational Background */}
//               {data.professionalBackground.educationalBackground && (
//                 <View style={styles.textSection}>
//                   <Text style={styles.textLabel}>Educational Background</Text>
//                   <Text style={styles.textValue}>{data.professionalBackground.educationalBackground}</Text>
//                 </View>
//               )}
//             </Card>
//           </>
//         )}

//         {/* Mentorship Preferences */}
//         {data.mentorshipPreferences && (
//           <>
//             <SectionHeader title="Mentorship Preferences" icon="users" />
//             <Card style={styles.sectionCard}>
//               {data.mentorshipPreferences.areas && (
//                 <View style={styles.tagsSection}>
//                   <Text style={styles.tagsLabel}>Areas</Text>
//                   <View style={styles.tagsContainer}>
//                     {data.mentorshipPreferences.areas.map((area, index) => (
//                       <Badge key={index} variant="secondary" style={styles.tag}>
//                         {area}
//                       </Badge>
//                     ))}
//                   </View>
//                 </View>
//               )}

//               {data.mentorshipPreferences.hourlyRate && (
//                 <View style={styles.textSection}>
//                   <Text style={styles.textLabel}>Hourly Rate</Text>
//                   <Text style={[styles.textValue, styles.priceText]}>
//                     ₹{data.mentorshipPreferences.hourlyRate}/hour
//                   </Text>
//                 </View>
//               )}

//               {data.mentorshipPreferences.availability && (
//                 <View style={styles.textSection}>
//                   <Text style={styles.textLabel}>Availability</Text>
//                   <Text style={styles.textValue}>{data.mentorshipPreferences.availability}</Text>
//                 </View>
//               )}
//             </Card>
//           </>
//         )}

//         {/* Charges */}
//         {data.charges && (
//           <>
//             <SectionHeader title="Charges" icon="banknote" />
//             <Card style={styles.sectionCard}>
//               <View style={styles.statsGrid}>
//                 {data.charges.hourlyRate && (
//                   <View style={styles.statCard}>
//                     <Banknote size={24} color="#f59e0b" />
//                     <Text style={styles.statValue}>₹{data.charges.hourlyRate}</Text>
//                     <Text style={styles.statLabel}>Hourly Rate</Text>
//                   </View>
//                 )}

//                 {data.charges.minimumEngagement && (
//                   <View style={styles.statCard}>
//                     <Calendar size={24} color="#10b981" />
//                     <Text style={styles.statValue}>{data.charges.minimumEngagement}</Text>
//                     <Text style={styles.statLabel}>Min. Engagement</Text>
//                   </View>
//                 )}
//               </View>
//             </Card>
//           </>
//         )}
//       </>
//     )
//   }

//   // Render influencer-specific sections
//   const renderInfluencerSections = () => {
//     if (!userData || userType !== "influencer") return null
//     const data = userData as InfluencerOnboardingData

//     return (
//       <>
//         {/* Influencer Details */}
//         <SectionHeader title="Influencer Details" icon="users" />
//         <View style={styles.sectionGrid}>
//           <Card style={styles.infoCard}>
//             <View style={styles.cardHeader}>
//               <User size={16} color="#6b7280" />
//               <Text style={styles.cardLabel}>Stage Name</Text>
//             </View>
//             <Text style={styles.cardValue}>{data.stageName || "Not provided"}</Text>
//           </Card>

//           <Card style={styles.infoCard}>
//             <View style={styles.cardHeader}>
//               <User size={16} color="#6b7280" />
//               <Text style={styles.cardLabel}>Applicant Name</Text>
//             </View>
//             <Text style={styles.cardValue}>{data.applicantName || "Not provided"}</Text>
//           </Card>
//         </View>

//         {/* Social Media */}
//         {data.socialMedia && (
//           <>
//             <SectionHeader title="Social Media" icon="trending-up" />
//             <Card style={styles.sectionCard}>
//               <View style={styles.statsGrid}>
//                 {data.socialMedia.totalFollowers && (
//                   <View style={styles.statCard}>
//                     <Users size={24} color="#8b5cf6" />
//                     <Text style={styles.statValue}>{data.socialMedia.totalFollowers.toLocaleString()}</Text>
//                     <Text style={styles.statLabel}>Total Followers</Text>
//                   </View>
//                 )}

//                 {data.socialMedia.averageEngagement && (
//                   <View style={styles.statCard}>
//                     <TrendingUp size={24} color="#3b82f6" />
//                     <Text style={styles.statValue}>{data.socialMedia.averageEngagement}%</Text>
//                     <Text style={styles.statLabel}>Avg. Engagement</Text>
//                   </View>
//                 )}
//               </View>

//               {/* Social Media Platforms */}
//               {data.socialMedia.platforms && data.socialMedia.platforms.length > 0 && (
//                 <View style={styles.platformsSection}>
//                   <Text style={styles.sectionSubtitle}>Platforms</Text>
//                   {data.socialMedia.platforms.map((platform, index) => (
//                     <View key={index} style={styles.platformItem}>
//                       <View style={styles.platformInfo}>
//                         <Text style={styles.platformName}>{platform.platform}</Text>
//                         <Text style={styles.platformHandle}>@{platform.handle}</Text>
//                       </View>
//                       <View style={styles.platformStats}>
//                         <Text style={styles.platformFollowers}>
//                           {platform.followers?.toLocaleString() || 0} followers
//                         </Text>
//                         {platform.engagementRate && (
//                           <Text style={styles.platformEngagement}>{platform.engagementRate}% engagement</Text>
//                         )}
//                       </View>
//                     </View>
//                   ))}
//                 </View>
//               )}
//             </Card>
//           </>
//         )}

//         {/* Content Preferences */}
//         {data.contentPreferences && (
//           <>
//             <SectionHeader title="Content & Collaboration" icon="file-text" />
//             <Card style={styles.sectionCard}>
//               {data.contentPreferences.contentCategories && (
//                 <View style={styles.tagsSection}>
//                   <Text style={styles.tagsLabel}>Content Categories</Text>
//                   <View style={styles.tagsContainer}>
//                     {data.contentPreferences.contentCategories.map((category, index) => (
//                       <Badge key={index} variant="secondary" style={styles.tag}>
//                         {category}
//                       </Badge>
//                     ))}
//                   </View>
//                 </View>
//               )}

//               {data.contentPreferences.brandCategories && (
//                 <View style={styles.tagsSection}>
//                   <Text style={styles.tagsLabel}>Brand Categories</Text>
//                   <View style={styles.tagsContainer}>
//                     {data.contentPreferences.brandCategories.map((category, index) => (
//                       <Badge key={index} variant="outline" style={styles.tag}>
//                         {category}
//                       </Badge>
//                     ))}
//                   </View>
//                 </View>
//               )}
//             </Card>
//           </>
//         )}

//         {/* Portfolio */}
//         {data.portfolio && (
//           <>
//             <SectionHeader title="Portfolio" icon="award" />
//             <Card style={styles.sectionCard}>
//               {data.portfolio.topPerformers && data.portfolio.topPerformers.length > 0 && (
//                 <View style={styles.portfolioSection}>
//                   <Text style={styles.sectionSubtitle}>Top Performers</Text>
//                   {data.portfolio.topPerformers.map((performer, index) => (
//                     <View key={index} style={styles.performerItem}>
//                       <View style={styles.performerInfo}>
//                         <Text style={styles.performerTitle}>
//                           {performer.platform} - {performer.contentType}
//                         </Text>
//                         {performer.brand && <Text style={styles.performerBrand}>Brand: {performer.brand}</Text>}
//                       </View>
//                       <View style={styles.performerStats}>
//                         {performer.views && (
//                           <Text style={styles.performerViews}>{performer.views.toLocaleString()} views</Text>
//                         )}
//                         {performer.engagement && (
//                           <Text style={styles.performerEngagement}>{performer.engagement}% engagement</Text>
//                         )}
//                       </View>
//                     </View>
//                   ))}
//                 </View>
//               )}

//               {/* Awards */}
//               {data.portfolio.awards && data.portfolio.awards.length > 0 && (
//                 <View style={styles.tagsSection}>
//                   <Text style={styles.tagsLabel}>Awards</Text>
//                   <View style={styles.tagsContainer}>
//                     {data.portfolio.awards.map((award, index) => (
//                       <Badge key={index} variant="default" style={styles.tag}>
//                         <Award size={12} color="#ffffff" />
//                         <Text style={styles.awardText}>{award}</Text>
//                       </Badge>
//                     ))}
//                   </View>
//                 </View>
//               )}
//             </Card>
//           </>
//         )}
//       </>
//     )
//   }

//   // Loading state
//   if (isLoading) {
//     return (
//       <SafeAreaView style={styles.container}>
//         <View style={styles.loadingContainer}>
//           <ActivityIndicator size="large" color="#3b82f6" />
//           <Text style={styles.loadingText}>Loading Profile...</Text>
//         </View>
//       </SafeAreaView>
//     )
//   }

//   // No data state
//   if (!userData || !userType) {
//     return (
//       <SafeAreaView style={styles.container}>
//         <ScrollView contentContainerStyle={styles.scrollContainer}>
//           <View style={styles.emptyContainer}>
//             <User size={64} color="#9ca3af" />
//             <Text style={styles.emptyTitle}>No Profile Data Found</Text>
//             <Text style={styles.emptyDescription}>
//               Complete your onboarding to view and manage your profile details.
//             </Text>
//             <Button
//               title="Complete Onboarding"
//               onPress={() => {
//                 // Navigate to onboarding screen
//                 // navigation.navigate('Onboarding');
//               }}
//               style={styles.emptyButton}
//             />
//           </View>
//         </ScrollView>
//       </SafeAreaView>
//     )
//   }

//   // Get user type display name
//   const getUserTypeDisplay = () => {
//     switch (userType) {
//       case "founder":
//         return "Founder"
//       case "investor":
//         return "Investor"
//       case "mentor":
//         return "Mentor"
//       case "influencer":
//         return "Influencer"
//       default:
//         return "User"
//     }
//   }

//   // Get user type color
//   const getUserTypeColor = () => {
//     switch (userType) {
//       case "founder":
//         return "#3b82f6" // Blue
//       case "investor":
//         return "#10b981" // Green
//       case "mentor":
//         return "#8b5cf6" // Purple
//       case "influencer":
//         return "#ec4899" // Pink
//       default:
//         return "#6b7280" // Gray
//     }
//   }

//   return (
//     <SafeAreaView style={styles.container}>
//       <ScrollView contentContainerStyle={styles.scrollContainer}>
//         {/* Profile Header */}
//         <View style={[styles.header, { backgroundColor: getUserTypeColor() + "20" }]}>
//           <View style={styles.headerContent}>
//             <View style={styles.profileInfo}>
//               {userData.profilePicture ? (
//                 <Image source={{ uri: userData.profilePicture }} style={styles.profileImage} />
//               ) : (
//                 <View style={[styles.profileImage, styles.profileImagePlaceholder]}>
//                   <User size={32} color="#ffffff" />
//                 </View>
//               )}
//               <View style={styles.profileText}>
//                 <Text style={styles.profileName}>{userData.applicantName}</Text>
//                 <View style={styles.profileBadge}>
//                   <Text style={[styles.profileType, { color: getUserTypeColor() }]}>{getUserTypeDisplay()}</Text>
//                 </View>
//               </View>
//             </View>
//           </View>
//         </View>

//         {/* Profile Content */}
//         <View style={styles.content}>
//           {/* Common Sections */}
//           {renderCommonSections()}

//           {/* User Type Specific Sections */}
//           {userType === "founder" && renderFounderSections()}
//           {userType === "investor" && renderInvestorSections()}
//           {userType === "mentor" && renderMentorSections()}
//           {userType === "influencer" && renderInfluencerSections()}

//           {/* Document Links */}
//           <SectionHeader title="Documents" icon="file-text" />
//           <Card style={styles.sectionCard}>
//             <View style={styles.documentsGrid}>
//               {userData.panFile && (
//                 <TouchableOpacity style={styles.documentItem} onPress={() => handleOpenFile(userData.panFile!)}>
//                   <FileText size={20} color="#3b82f6" />
//                   <Text style={styles.documentText}>PAN Card</Text>
//                   <ExternalLink size={16} color="#9ca3af" />
//                 </TouchableOpacity>
//               )}

//               {userData.aadhaarFile && (
//                 <TouchableOpacity style={styles.documentItem} onPress={() => handleOpenFile(userData.aadhaarFile!)}>
//                   <FileText size={20} color="#10b981" />
//                   <Text style={styles.documentText}>Aadhaar Card</Text>
//                   <ExternalLink size={16} color="#9ca3af" />
//                 </TouchableOpacity>
//               )}

//               {userData.proofOfAddress && (
//                 <TouchableOpacity style={styles.documentItem} onPress={() => handleOpenFile(userData.proofOfAddress!)}>
//                   <FileText size={20} color="#f59e0b" />
//                   <Text style={styles.documentText}>Address Proof</Text>
//                   <ExternalLink size={16} color="#9ca3af" />
//                 </TouchableOpacity>
//               )}

//               {userData.cancelledCheque && (
//                 <TouchableOpacity style={styles.documentItem} onPress={() => handleOpenFile(userData.cancelledCheque!)}>
//                   <Banknote size={20} color="#8b5cf6" />
//                   <Text style={styles.documentText}>Cancelled Cheque</Text>
//                   <ExternalLink size={16} color="#9ca3af" />
//                 </TouchableOpacity>
//               )}
//             </View>
//           </Card>
//         </View>
//       </ScrollView>

//       {/* Edit Profile Modal */}
//       <Modal visible={isEditingMode} animationType="slide" onRequestClose={() => setIsEditingMode(false)}>
//         <ProfileEditForm
//           initialData={userData}
//           fields={getEditableFields()}
//           onSave={handleEditProfile}
//           onCancel={() => setIsEditingMode(false)}
//         />
//       </Modal>
//     </SafeAreaView>
//   )
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: "#f9fafb",
//   },
//   scrollContainer: {
//     paddingBottom: 32,
//   },
//   loadingContainer: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//     gap: 16,
//   },
//   loadingText: {
//     fontSize: 16,
//     color: "#6b7280",
//   },
//   emptyContainer: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//     padding: 32,
//     minHeight: 500,
//   },
//   emptyTitle: {
//     fontSize: 20,
//     fontWeight: "bold",
//     color: "#111827",
//     marginTop: 16,
//     marginBottom: 8,
//   },
//   emptyDescription: {
//     fontSize: 14,
//     color: "#6b7280",
//     textAlign: "center",
//     marginBottom: 24,
//   },
//   emptyButton: {
//     minWidth: 200,
//   },
//   header: {
//     paddingHorizontal: 20,
//     paddingTop: 20,
//     paddingBottom: 32,
//     borderBottomLeftRadius: 24,
//     borderBottomRightRadius: 24,
//   },
//   headerContent: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//   },
//   profileInfo: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 16,
//   },
//   profileImage: {
//     width: 64,
//     height: 64,
//     borderRadius: 32,
//   },
//   profileImagePlaceholder: {
//     backgroundColor: "#3b82f6",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   profileText: {
//     gap: 4,
//   },
//   profileName: {
//     fontSize: 20,
//     fontWeight: "bold",
//     color: "#111827",
//   },
//   profileBadge: {
//     backgroundColor: "#ffffff",
//     paddingHorizontal: 12,
//     paddingVertical: 4,
//     borderRadius: 12,
//     alignSelf: "flex-start",
//   },
//   profileType: {
//     fontSize: 12,
//     fontWeight: "600",
//   },
//   content: {
//     paddingHorizontal: 20,
//     paddingTop: 24,
//     gap: 24,
//   },
//   sectionGrid: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     gap: 12,
//   },
//   infoCard: {
//     flex: 1,
//     minWidth: 150,
//     padding: 16,
//     gap: 8,
//   },
//   cardHeader: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 8,
//   },
//   cardLabel: {
//     fontSize: 12,
//     color: "#6b7280",
//     fontWeight: "500",
//   },
//   cardValue: {
//     fontSize: 14,
//     color: "#111827",
//     fontWeight: "600",
//   },
//   fileButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 4,
//     marginTop: 8,
//   },
//   fileButtonText: {
//     fontSize: 12,
//     color: "#3b82f6",
//     fontWeight: "500",
//   },
//   sectionCard: {
//     padding: 20,
//     gap: 20,
//   },
//   subsectionTitle: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#374151",
//     marginBottom: 12,
//   },
//   addressGrid: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     gap: 16,
//   },
//   addressField: {
//     flex: 1,
//     minWidth: 120,
//   },
//   addressLabel: {
//     fontSize: 12,
//     color: "#6b7280",
//     marginBottom: 4,
//   },
//   addressValue: {
//     fontSize: 14,
//     color: "#111827",
//     fontWeight: "500",
//   },
//   statsGrid: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     gap: 16,
//   },
//   statCard: {
//     flex: 1,
//     minWidth: 120,
//     alignItems: "center",
//     padding: 16,
//     backgroundColor: "#f8fafc",
//     borderRadius: 12,
//     gap: 8,
//   },
//   statValue: {
//     fontSize: 18,
//     fontWeight: "bold",
//     color: "#111827",
//     textAlign: "center",
//   },
//   statLabel: {
//     fontSize: 12,
//     color: "#6b7280",
//     textAlign: "center",
//   },
//   tagsSection: {
//     gap: 8,
//   },
//   tagsLabel: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#374151",
//   },
//   tagsContainer: {
//     flexDirection: "row",
//     flexWrap: "wrap",
//     gap: 8,
//   },
//   tag: {
//     marginRight: 8,
//     marginBottom: 8,
//   },
//   textSection: {
//     gap: 4,
//   },
//   textLabel: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#374151",
//   },
//   textValue: {
//     fontSize: 14,
//     color: "#4b5563",
//     lineHeight: 20,
//   },
//   priceText: {
//     fontSize: 18,
//     fontWeight: "bold",
//     color: "#111827",
//   },
//   pitchDeckContainer: {
//     gap: 12,
//   },
//   pitchDeckHeader: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 12,
//   },
//   pitchDeckInfo: {
//     flex: 1,
//   },
//   pitchDeckTitle: {
//     fontSize: 16,
//     fontWeight: "600",
//     color: "#111827",
//   },
//   pitchDeckSubtitle: {
//     fontSize: 12,
//     color: "#6b7280",
//   },
//   pitchDeckDescription: {
//     fontSize: 14,
//     color: "#4b5563",
//     lineHeight: 20,
//   },
//   teamMemberItem: {
//     paddingVertical: 12,
//     borderBottomWidth: 1,
//     borderBottomColor: "#e5e7eb",
//   },
//   teamMemberHeader: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 12,
//     marginBottom: 12,
//   },
//   teamMemberAvatar: {
//     width: 40,
//     height: 40,
//     borderRadius: 20,
//     backgroundColor: "#3b82f6",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   teamMemberInfo: {
//     flex: 1,
//   },
//   teamMemberName: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#111827",
//   },
//   teamMemberRole: {
//     fontSize: 12,
//     color: "#6b7280",
//   },
//   teamMemberDetails: {
//     gap: 8,
//   },
//   teamMemberDetail: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 8,
//   },
//   teamMemberDetailText: {
//     fontSize: 12,
//     color: "#6b7280",
//   },
//   platformsSection: {
//     gap: 12,
//   },
//   sectionSubtitle: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#374151",
//   },
//   platformItem: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "space-between",
//     paddingVertical: 12,
//     borderBottomWidth: 1,
//     borderBottomColor: "#e5e7eb",
//   },
//   platformInfo: {
//     flex: 1,
//   },
//   platformName: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#111827",
//   },
//   platformHandle: {
//     fontSize: 12,
//     color: "#6b7280",
//   },
//   platformStats: {
//     alignItems: "flex-end",
//   },
//   platformFollowers: {
//     fontSize: 12,
//     fontWeight: "600",
//     color: "#111827",
//   },
//   platformEngagement: {
//     fontSize: 11,
//     color: "#6b7280",
//   },
//   portfolioSection: {
//     gap: 12,
//   },
//   performerItem: {
//     paddingVertical: 12,
//     borderBottomWidth: 1,
//     borderBottomColor: "#e5e7eb",
//   },
//   performerInfo: {
//     marginBottom: 8,
//   },
//   performerTitle: {
//     fontSize: 14,
//     fontWeight: "600",
//     color: "#111827",
//   },
//   performerBrand: {
//     fontSize: 12,
//     color: "#6b7280",
//   },
//   performerStats: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 16,
//   },
//   performerViews: {
//     fontSize: 12,
//     color: "#111827",
//   },
//   performerEngagement: {
//     fontSize: 12,
//     color: "#10b981",
//   },
//   awardText: {
//     fontSize: 12,
//     color: "#ffffff",
//     marginLeft: 4,
//   },
//   documentsGrid: {
//     gap: 12,
//   },
//   documentItem: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 12,
//     paddingVertical: 12,
//     borderBottomWidth: 1,
//     borderBottomColor: "#e5e7eb",
//   },
//   documentText: {
//     flex: 1,
//     fontSize: 14,
//     color: "#111827",
//     fontWeight: "500",
//   },
// })

// export default ProfileScreen



import { UserService } from '@/service/user.service';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { signOut } from 'firebase/auth';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Image,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import Loading from '../../components/common/Loading';
import { auth } from '../../config/firebase';
import { useAuth } from '../../hooks/useAuth';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, profile, refreshProfile } = useAuth();
  const [loading, setLoading] = useState(false);
  const [editMode, setEditMode] = useState(false);

  // Form states
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');

  useEffect(() => {
    if (profile) {
      setDisplayName(profile.displayName || '');
      setEmail(profile.email || '');
      // Set phone based on role
      if (profile.role === 'founder' && profile.founderProfile) {
        setPhone(profile.founderProfile.contactDetails?.mobile || '');
      } else if (profile.role === 'investor' && profile.investorProfile) {
        setPhone(profile.investorProfile.contactDetails?.mobile || '');
      } else if (profile.role === 'mentor' && profile.mentorProfile) {
        setPhone(profile.mentorProfile.contactDetails?.mobile || '');
      } else if (profile.role === 'influencer' && profile.influencerProfile) {
        setPhone(profile.influencerProfile.contactDetails?.mobile || '');
      }
    }
  }, [profile]);

  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await signOut(auth);
              router.replace('/login');
            } catch (error) {
              Alert.alert('Error', 'Failed to logout. Please try again.');
            }
          },
        },
      ]
    );
  };

  const handleSave = async () => {
    if (!user || !profile) return;

    setLoading(true);
    try {
      // Update basic info
      await UserService.updateUserProfile(user.uid, {
        displayName,
        email,
      });

      // Update role-specific phone number
      if (profile.role === 'founder' && profile.founderProfile) {
        await UserService.updateRoleProfile(user.uid, 'founder', {
          ...profile.founderProfile,
          contactDetails: {
            ...profile.founderProfile.contactDetails,
            mobile: phone,
          },
        });
      } else if (profile.role === 'investor' && profile.investorProfile) {
        await UserService.updateRoleProfile(user.uid, 'investor', {
          ...profile.investorProfile,
          contactDetails: {
            ...profile.investorProfile.contactDetails,
            mobile: phone,
          },
        });
      } else if (profile.role === 'mentor' && profile.mentorProfile) {
        await UserService.updateRoleProfile(user.uid, 'mentor', {
          ...profile.mentorProfile,
          contactDetails: {
            ...profile.mentorProfile.contactDetails,
            mobile: phone,
          },
        });
      } else if (profile.role === 'influencer' && profile.influencerProfile) {
        await UserService.updateRoleProfile(user.uid, 'influencer', {
          ...profile.influencerProfile,
          contactDetails: {
            ...profile.influencerProfile.contactDetails,
            mobile: phone,
          },
        });
      }

      await refreshProfile();
      setEditMode(false);
      Alert.alert('Success', 'Profile updated successfully!');
    } catch (error) {
      Alert.alert('Error', 'Failed to update profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getRoleColor = () => {
    if (!profile) return '#6C63FF';
    
    switch (profile.role) {
      case 'founder': return '#6C63FF';
      case 'investor': return '#36D1DC';
      case 'mentor': return '#FFB347';
      case 'influencer': return '#FF6584';
      default: return '#6C63FF';
    }
  };

  const getRoleTitle = () => {
    if (!profile) return 'User';
    
    switch (profile.role) {
      case 'founder': return 'Startup Founder';
      case 'investor': return profile.investorProfile?.investorType || 'Investor';
      case 'mentor': return 'Mentor';
      case 'influencer': return 'Influencer';
      default: return 'User';
    }
  };

  if (!user || !profile) {
    return <Loading />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.profileHeader}>
            <View style={styles.profileImageContainer}>
              {profile.photoURL ? (
                <Image source={{ uri: profile.photoURL }} style={styles.profileImage} />
              ) : (
                <View style={[styles.profilePlaceholder, { backgroundColor: getRoleColor() }]}>
                  <Text style={styles.profileInitial}>
                    {displayName.charAt(0).toUpperCase()}
                  </Text>
                </View>
              )}
            </View>
            <View style={styles.profileInfo}>
              {editMode ? (
                <TextInput
                  style={styles.nameInput}
                  value={displayName}
                  onChangeText={setDisplayName}
                  placeholder="Enter your name"
                />
              ) : (
                <Text style={styles.name}>{displayName}</Text>
              )}
              <Text style={styles.email}>{email}</Text>
              <View style={[styles.roleBadge, { backgroundColor: getRoleColor() + '20' }]}>
                <Text style={[styles.roleText, { color: getRoleColor() }]}>
                  {getRoleTitle()}
                </Text>
              </View>
            </View>
          </View>

          <View style={styles.actionButtons}>
            {editMode ? (
              <>
                <TouchableOpacity
                  style={[styles.actionButton, styles.cancelButton]}
                  onPress={() => setEditMode(false)}
                  disabled={loading}
                >
                  <Ionicons name="close-outline" size={20} color="#666" />
                  <Text style={styles.actionButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.actionButton, styles.saveButton]}
                  onPress={handleSave}
                  disabled={loading}
                >
                  {loading ? (
                    <Ionicons name="refresh-outline" size={20} color="#FFFFFF" />
                  ) : (
                    <Ionicons name="checkmark-outline" size={20} color="#FFFFFF" />
                  )}
                  <Text style={[styles.actionButtonText, styles.saveButtonText]}>
                    {loading ? 'Saving...' : 'Save'}
                  </Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => setEditMode(true)}
                >
                  <Ionicons name="create-outline" size={20} color="#6C63FF" />
                  <Text style={styles.actionButtonText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={handleLogout}
                >
                  <Ionicons name="log-out-outline" size={20} color="#EF4444" />
                  <Text style={[styles.actionButtonText, styles.logoutText]}>
                    Logout
                  </Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>

        {/* Basic Information */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Basic Information</Text>
          
          <View style={styles.formGroup}>
            <Text style={styles.label}>Full Name</Text>
            {editMode ? (
              <TextInput
                style={styles.input}
                value={displayName}
                onChangeText={setDisplayName}
                placeholder="Enter your full name"
              />
            ) : (
              <Text style={styles.value}>{displayName}</Text>
            )}
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Email Address</Text>
            {editMode ? (
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                placeholder="Enter your email"
              />
            ) : (
              <Text style={styles.value}>{email}</Text>
            )}
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>Phone Number</Text>
            {editMode ? (
              <TextInput
                style={styles.input}
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                placeholder="Enter your phone number"
              />
            ) : (
              <Text style={styles.value}>{phone || 'Not set'}</Text>
            )}
          </View>

          <View style={styles.formGroup}>
            <Text style={styles.label}>User ID</Text>
            <Text style={styles.value}>{user.uid}</Text>
          </View>
        </View>

        {/* Role-Specific Information */}
        {profile.role === 'founder' && profile.founderProfile && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Startup Information</Text>
            
            <View style={styles.formGroup}>
              <Text style={styles.label}>Company Name</Text>
              <Text style={styles.value}>
                {profile.founderProfile.companyName || 'Not set'}
              </Text>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Incorporation Date</Text>
              <Text style={styles.value}>
                {profile.founderProfile.dateOfIncorporation || 'Not set'}
              </Text>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Funding Stage</Text>
              <Text style={styles.value}>
                {profile.founderProfile.fundingStage 
                  ? profile.founderProfile.fundingStage.toUpperCase() 
                  : 'Not set'}
              </Text>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Team Members</Text>
              <Text style={styles.value}>
                {profile.founderProfile.teamMembers?.length || 0} members
              </Text>
            </View>
          </View>
        )}

        {profile.role === 'investor' && profile.investorProfile && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Investment Information</Text>
            
            <View style={styles.formGroup}>
              <Text style={styles.label}>Investor Type</Text>
              <Text style={styles.value}>
                {profile.investorProfile.investorType || 'Not set'}
              </Text>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Ticket Size</Text>
              <Text style={styles.value}>
                ${profile.investorProfile.investmentPreferences?.ticketSize?.min?.toLocaleString() || '0'} - 
                ${profile.investorProfile.investmentPreferences?.ticketSize?.max?.toLocaleString() || '0'}
              </Text>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Sectors</Text>
              <Text style={styles.value}>
                {profile.investorProfile.investmentPreferences?.sectors?.join(', ') || 'Not set'}
              </Text>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Total Investments</Text>
              <Text style={styles.value}>
                {profile.investorProfile.trackRecord?.totalInvestments || 0}
              </Text>
            </View>
          </View>
        )}

        {profile.role === 'mentor' && profile.mentorProfile && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Mentorship Information</Text>
            
            <View style={styles.formGroup}>
              <Text style={styles.label}>Professional Title</Text>
              <Text style={styles.value}>
                {profile.mentorProfile.professionalTitle || 'Not set'}
              </Text>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Years of Experience</Text>
              <Text style={styles.value}>
                {profile.mentorProfile.professionalBackground?.yearsOfExperience || 0} years
              </Text>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Areas of Expertise</Text>
              <Text style={styles.value}>
                {profile.mentorProfile.professionalBackground?.areasOfExpertise?.join(', ') || 'Not set'}
              </Text>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Hourly Rate</Text>
              <Text style={styles.value}>
                ${profile.mentorProfile.charges?.hourlyRate || 0}/hour
              </Text>
            </View>
          </View>
        )}

        {profile.role === 'influencer' && profile.influencerProfile && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Influencer Information</Text>
            
            <View style={styles.formGroup}>
              <Text style={styles.label}>Stage Name</Text>
              <Text style={styles.value}>
                {profile.influencerProfile.stageName || 'Not set'}
              </Text>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Total Followers</Text>
              <Text style={styles.value}>
                {profile.influencerProfile.performanceMetrics?.totalFollowers?.toLocaleString() || 0}
              </Text>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Engagement Rate</Text>
              <Text style={styles.value}>
                {profile.influencerProfile.performanceMetrics?.averageEngagement?.toFixed(1) || 0}%
              </Text>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Primary Platform</Text>
              <Text style={styles.value}>
                {profile.influencerProfile.socialMedia?.platforms?.find(p => p.primary)?.platform || 'Not set'}
              </Text>
            </View>
          </View>
        )}

        {/* Account Settings */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account Settings</Text>
          
          <TouchableOpacity style={styles.menuItem}>
            <Ionicons name="notifications-outline" size={20} color="#666" />
            <Text style={styles.menuText}>Notifications</Text>
            <Ionicons name="chevron-forward" size={20} color="#999" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem}>
            <Ionicons name="lock-closed-outline" size={20} color="#666" />
            <Text style={styles.menuText}>Privacy & Security</Text>
            <Ionicons name="chevron-forward" size={20} color="#999" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem}>
            <Ionicons name="help-circle-outline" size={20} color="#666" />
            <Text style={styles.menuText}>Help & Support</Text>
            <Ionicons name="chevron-forward" size={20} color="#999" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.menuItem}>
            <Ionicons name="information-circle-outline" size={20} color="#666" />
            <Text style={styles.menuText}>About Nebula Accelerator</Text>
            <Ionicons name="chevron-forward" size={20} color="#999" />
          </TouchableOpacity>
        </View>

        {/* Danger Zone */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Danger Zone</Text>
          
          <TouchableOpacity style={[styles.menuItem, styles.dangerItem]} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={20} color="#EF4444" />
            <Text style={[styles.menuText, styles.dangerText]}>Logout</Text>
          </TouchableOpacity>

          <TouchableOpacity style={[styles.menuItem, styles.dangerItem]}>
            <Ionicons name="trash-outline" size={20} color="#EF4444" />
            <Text style={[styles.menuText, styles.dangerText]}>Delete Account</Text>
            <Ionicons name="chevron-forward" size={20} color="#EF4444" />
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Member since {profile.createdAt 
              ? new Date(profile.createdAt).toLocaleDateString('en-US', {
                  month: 'long',
                  year: 'numeric'
                })
              : 'Recently'}
          </Text>
          <Text style={styles.footerVersion}>v1.0.0</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  header: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  profileImageContainer: {
    marginRight: 16,
  },
  profileImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  profilePlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  profileInitial: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  profileInfo: {
    flex: 1,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1A1A2E',
    marginBottom: 4,
  },
  nameInput: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1A1A2E',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    paddingVertical: 4,
    marginBottom: 4,
  },
  email: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  roleBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  roleText: {
    fontSize: 12,
    fontWeight: '600',
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    flex: 1,
    marginHorizontal: 4,
    justifyContent: 'center',
  },
  cancelButton: {
    borderColor: '#E0E0E0',
  },
  saveButton: {
    backgroundColor: '#6C63FF',
    borderColor: '#6C63FF',
  },
  actionButtonText: {
    marginLeft: 8,
    fontSize: 14,
    fontWeight: '600',
    color: '#666',
  },
  saveButtonText: {
    color: '#FFFFFF',
  },
  logoutText: {
    color: '#EF4444',
  },
  section: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginVertical: 10,
    borderRadius: 16,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1A1A2E',
    marginBottom: 16,
  },
  formGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 12,
    color: '#999',
    marginBottom: 4,
    fontWeight: '500',
  },
  value: {
    fontSize: 16,
    color: '#333',
  },
  input: {
    fontSize: 16,
    color: '#333',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  dangerItem: {
    borderBottomColor: 'rgba(239, 68, 68, 0.1)',
  },
  menuText: {
    flex: 1,
    marginLeft: 12,
    fontSize: 16,
    color: '#333',
  },
  dangerText: {
    color: '#EF4444',
  },
  footer: {
    padding: 20,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 14,
    color: '#999',
    marginBottom: 8,
  },
  footerVersion: {
    fontSize: 12,
    color: '#CCC',
  },
});