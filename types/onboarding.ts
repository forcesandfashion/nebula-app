// types/onboarding.ts
export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  founderData?: FounderOnboardingData;
}
export interface FounderOnboardingData {
  // Identity Details
  applicantName: string
  companyName: string
  dateOfIncorporation: string
  dateOfBirth: string
  nationality: "Indian" | "Other"
  panNumber: string
  panFile: File | null
  aadhaarNumber: string
  aadhaarFile: File | null
  proofOfIdentity: "UID/Aadhaar" | "Passport" | "Voters ID" | "Driving Licence"
  tanNumber: string

  profilePicture?: string | File | null // base64 or File object

  // Address Details
  correspondenceAddress: {
    city: string
    pincode: string
    state: string
    country: string
  }
  contactDetails: {
    officePhone: string
    mobile: string
    email: string
    residentialPhone: string
  }
  proofOfAddress: File | null
  permanentAddress: {
    city: string
    pincode: string
    state: string
    country: string
  }
  gstNumber: string
  gstCertificate: File | null

  // Bank Details
  bankName: string
  branch: string
  ifscCode: string
  bankAccountName: string
  cancelledCheque: File | null

  // Declaration
  declarationAccepted: boolean
  signature: string // base64 signature image

  // Pitch Deck
  pitchDeckVideo: File | null
  pitchDeckDescription: string

  // Team Members
  teamMembers: TeamMember[]
}

export interface TeamMember {
  id: string
  name: string
  email: string
  role: string
  accessLevel: "view" | "edit" | "admin"
  phone: string
}


// types/onboarding/OnboardingType.ts

// ───────────────────────────────────────────────
// 🧾 MAIN INTERFACE
// ───────────────────────────────────────────────

export interface InfluencerOnboardingData {
  // 🪪 Identity Details
  applicantName: string
  stageName: string
  dateOfBirth: string
  nationality: "Indian" | "Other"
  proofOfIdentity: "UID/Aadhaar" | "Passport" | "Voters ID" | "Driving Licence"

  panNumber: string
  aadhaarNumber: string

  profilePicture?: string | File | null
  panFile?: File | null
  aadhaarFile?: File | null
  gstCertificate?: File | null

  // 🏠 Address Details
  correspondenceAddress: Address
  permanentAddress: Address
  contactDetails: ContactDetails
  proofOfAddress: File | null

  // 🏦 Bank Details
  bankName: string
  branch: string
  ifscCode: string
  bankAccountName: string
  cancelledCheque: File | null

  // 📱 Social Media Presence
  socialMedia: SocialMediaData

  // 🎬 Content & Collaboration
  contentPreferences: ContentPreferences

  // 💰 Charges
  charges: InfluencerCharges

  // 🏆 Portfolio & Metrics
  portfolio: PortfolioData

  // 🧾 Declaration
  declarationAccepted: boolean
  signature: string
}

// ───────────────────────────────────────────────
// 📍 SUB INTERFACES
// ───────────────────────────────────────────────

export interface Address {
  city: string
  pincode: string
  state: string
  country: string
}

export interface ContactDetails {
  managerPhone: string
  mobile: string
  email: string
  emergencyContact: string
}

// 💰 Charges for each platform or service
export interface InfluencerCharges {
  instagramPost: number
  instagramStory: number
  instagramReel: number
  youtubeVideo: number
  twitterPost: number
  linkedinPost: number
  eventAppearance: number
  brandAmbassador: number
  custom: number
}

// 📱 Social Media Details
export interface SocialMediaPlatform {
  id: string
  platform: string
  handle: string
  followers: number
  engagementRate: number
  link: string
    ageRange: Record<string, number> // e.g. { "18-24": 40, "25-34": 35 }

  primary: boolean
}

export interface AudienceDemographics {
  ageRange: string | number | readonly string[] | undefined
  gender: string | number | readonly string[] | undefined
  ageGroups: Record<string, number> // e.g. { "18-24": 40, "25-34": 35 }
  genderSplit: { male: number; female: number; other: number }
  locations: string[]
  interests: string[]
  languages: string[]
}


export interface SocialMediaData {
  platforms: SocialMediaPlatform[]
  totalFollowers: number
  averageEngagement: number
  primaryAudience: string
  audienceDemographics: AudienceDemographics
}

// 🎬 Content & Collaboration
export interface RateCard {
  instagramPost: number
  instagramStory: number
  instagramReel: number
  youtubeVideo: number
  twitterPost: number
  linkedinPost: number
  eventAppearance: number
  brandAmbassador: number
  custom: number
}

export interface ContentPreferences {
  contentCategories: string[]
  brandCategories: string[]
  collaborationTypes: string[]
  pastBrands: string[]
  rateCard: RateCard
  exclusivity: boolean
  contentGuidelines: string
}

// 🏆 Portfolio & Metrics
export interface TopPerformer {
  id: string
  platform: string
  contentType: string
  link: string
  views: number
  engagement: number
  brand?: string
}

export interface PortfolioData {
  topPerformers: TopPerformer[]
  caseStudies: string
  awards: string[]
  mediaFeatures: string[]
}


//Mentor Onboarding Types
export interface MentorOnboardingData {
  aadhaarNumber: string
  panNumber: string
  gstCertificate: File | null
  aadhaarFile: File | null
  panFile: File | null
  // Identity Details
  applicantName: string
  professionalTitle: string
  companyName: string
  dateOfBirth: string
  nationality: "Indian" | "Other"
  proofOfIdentity: "UID/Aadhaar" | "Passport" | "Voters ID" | "Driving Licence"

  profilePicture?: string | File | null // base64 or File object

  // Address Details
  correspondenceAddress: {
    city: string
    pincode: string
    state: string
    country: string
  }
  contactDetails: {
    officePhone: string
    mobile: string
    email: string
    residentialPhone: string
  }
  proofOfAddress: File | null
  permanentAddress: {
    city: string
    pincode: string
    state: string
    country: string
  }

  // Bank Details
  bankName: string
  branch: string
  ifscCode: string
  bankAccountName: string
  cancelledCheque: File | null

  // Professional Background
  professionalBackground: {
    yearsOfExperience: number
    currentPosition: string
    currentCompany: string
    industry: string
    areasOfExpertise: string[]
    previousCompanies: string[]
    educationalBackground: string
    certifications: string[]
    linkedinProfile: string
    personalWebsite: string
  }

  // Mentorship Preferences
  mentorshipPreferences: {
    areas: string[]
    stages: string[]
    commitment: string
    meetingFrequency: string
    mentorshipStyle: string[]
    availability: string
    compensation: "volunteer" | "paid" | "equity" | "hybrid"
    hourlyRate?: number
  }

  // Charges
  charges: {
    hourlyRate: number
    minimumEngagement: string
    cancellationPolicy: string
  }

  // Success Stories
  successStories: {
    pastMentees: number
    successStories: string
    notableAchievements: string
    testimonials: string
  }

  // Declaration
  declarationAccepted: boolean
  signature: string
}

//Investor Onboarding Type
export interface InvestorOnboardingData {
  gstCertificate: File | null
  gstNumber: unknown
  aadhaarNumber: string
  // Identity Details
  applicantName: string
  investorType:
    | "Angel Investor"
    | "Venture Capital"
    | "Private Equity"
    | "Family Office"
    | "Corporate Investor"
    | "Individual"
  companyName: string
  dateOfIncorporation: string
  dateOfBirth: string
  nationality: "Indian" | "Other"
  proofOfIdentity: "UID/Aadhaar" | "Passport" | "Voters ID" | "Driving Licence"
  tanNumber: string

  profilePicture?: string | File | null
  panFile?: File | null        
  aadhaarFile?: File | null    

  // Address Details
  correspondenceAddress: {
    city: string
    pincode: string
    state: string
    country: string
  }
  contactDetails: {
    officePhone: string
    mobile: string
    email: string
    residentialPhone: string
  }
  proofOfAddress: File | null
  permanentAddress: {
    city: string
    pincode: string
    state: string
    country: string
  }

  // Bank Details
  bankName: string
  branch: string
  ifscCode: string
  bankAccountName: string
  cancelledCheque: File | null

  // Investment Preferences
  investmentPreferences: {
    sectors: string[]
    stages: string[]
    ticketSize: {
      min: number
      max: number
    }
    geography: string[]
    investmentHorizon: string
    coInvestment: boolean
    boardSeat: boolean
  }

  // Track Record
  trackRecord: {
    totalInvestments: number
    successfulExits: number
    currentPortfolio: number
    averageInvestmentSize: number
    notableInvestments: string
  }

  // Declaration
  declarationAccepted: boolean
  signature: string
}

export type OnboardingDataType = FounderOnboardingData | InvestorOnboardingData | MentorOnboardingData | InfluencerOnboardingData


// Define user types
export type UserType = 'founder' | 'investor' | 'mentor' | 'influencer' | null;


export type OnboardingData =
  | FounderOnboardingData
  | InvestorOnboardingData
  | MentorOnboardingData
  | InfluencerOnboardingData

