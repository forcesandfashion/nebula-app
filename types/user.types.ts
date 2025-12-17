// User role types
export type UserRole = 'founder' | 'investor' | 'mentor' | 'influencer';

// Base User Interface
export interface User {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

// ───────────────────────────────────────────────
// 🚀 FOUNDER TYPES
// ───────────────────────────────────────────────
export interface FounderProfile {
  // Identity Details
  applicantName: string;
  companyName: string;
  dateOfIncorporation: string;
  dateOfBirth: string;
  nationality: "Indian" | "Other";
  panNumber: string;
  panFileURL?: string;
  aadhaarNumber: string;
  aadhaarFileURL?: string;
  proofOfIdentity: "UID/Aadhaar" | "Passport" | "Voters ID" | "Driving Licence";
  tanNumber: string;
  profilePictureURL?: string;

  // Address Details
  correspondenceAddress: {
    city: string;
    pincode: string;
    state: string;
    country: string;
  };
  contactDetails: {
    officePhone: string;
    mobile: string;
    email: string;
    residentialPhone: string;
  };
  proofOfAddressURL?: string;
  permanentAddress: {
    city: string;
    pincode: string;
    state: string;
    country: string;
  };
  gstNumber: string;
  gstCertificateURL?: string;

  // Bank Details
  bankName: string;
  branch: string;
  ifscCode: string;
  bankAccountName: string;
  cancelledChequeURL?: string;

  // Declaration
  declarationAccepted: boolean;
  signatureURL?: string;

  // Pitch Deck
  pitchDeckVideoURL?: string;
  pitchDeckDescription: string;

  // Team Members
  teamMembers: TeamMember[];

  // Business Metrics
  fundingStage: 'pre-seed' | 'seed' | 'series-a' | 'series-b' | 'series-c' | 'growth';
  valuation?: number;
  totalFunding?: number;
  monthlyRevenue?: number;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
  accessLevel: "view" | "edit" | "admin";
  phone: string;
}

// ───────────────────────────────────────────────
// 💰 INVESTOR TYPES
// ───────────────────────────────────────────────
export interface InvestorProfile {
  // Identity Details
  applicantName: string;
  investorType: "Angel Investor" | "Venture Capital" | "Private Equity" | "Family Office" | "Corporate Investor" | "Individual";
  companyName: string;
  dateOfIncorporation: string;
  dateOfBirth: string;
  nationality: "Indian" | "Other";
  proofOfIdentity: "UID/Aadhaar" | "Passport" | "Voters ID" | "Driving Licence";
  tanNumber: string;
  profilePictureURL?: string;
  panFileURL?: string;
  aadhaarFileURL?: string;
  gstCertificateURL?: string;
  gstNumber: string;

  // Address Details
  correspondenceAddress: {
    city: string;
    pincode: string;
    state: string;
    country: string;
  };
  contactDetails: {
    officePhone: string;
    mobile: string;
    email: string;
    residentialPhone: string;
  };
  proofOfAddressURL?: string;
  permanentAddress: {
    city: string;
    pincode: string;
    state: string;
    country: string;
  };

  // Bank Details
  bankName: string;
  branch: string;
  ifscCode: string;
  bankAccountName: string;
  cancelledChequeURL?: string;

  // Investment Preferences
  investmentPreferences: {
    sectors: string[];
    stages: string[];
    ticketSize: {
      min: number;
      max: number;
    };
    geography: string[];
    investmentHorizon: string;
    coInvestment: boolean;
    boardSeat: boolean;
  };

  // Track Record
  trackRecord: {
    totalInvestments: number;
    successfulExits: number;
    currentPortfolio: number;
    averageInvestmentSize: number;
    notableInvestments: string[];
  };

  // Portfolio Performance
  portfolioPerformance: {
    totalInvested: number;
    currentValue: number;
    roi: number;
    activeInvestments: number;
  };

  // Declaration
  declarationAccepted: boolean;
  signatureURL?: string;
}

// ───────────────────────────────────────────────
// 🎓 MENTOR TYPES
// ───────────────────────────────────────────────
export interface MentorProfile {
  aadhaarNumber: string;
  panNumber: string;
  gstCertificateURL?: string;
  aadhaarFileURL?: string;
  panFileURL?: string;
  
  // Identity Details
  applicantName: string;
  professionalTitle: string;
  companyName: string;
  dateOfBirth: string;
  nationality: "Indian" | "Other";
  proofOfIdentity: "UID/Aadhaar" | "Passport" | "Voters ID" | "Driving Licence";
  profilePictureURL?: string;

  // Address Details
  correspondenceAddress: {
    city: string;
    pincode: string;
    state: string;
    country: string;
  };
  contactDetails: {
    officePhone: string;
    mobile: string;
    email: string;
    residentialPhone: string;
  };
  proofOfAddressURL?: string;
  permanentAddress: {
    city: string;
    pincode: string;
    state: string;
    country: string;
  };

  // Bank Details
  bankName: string;
  branch: string;
  ifscCode: string;
  bankAccountName: string;
  cancelledChequeURL?: string;

  // Professional Background
  professionalBackground: {
    yearsOfExperience: number;
    currentPosition: string;
    currentCompany: string;
    industry: string;
    areasOfExpertise: string[];
    previousCompanies: string[];
    educationalBackground: string;
    certifications: string[];
    linkedinProfile: string;
    personalWebsite: string;
  };

  // Mentorship Preferences
  mentorshipPreferences: {
    areas: string[];
    stages: string[];
    commitment: string;
    meetingFrequency: string;
    mentorshipStyle: string[];
    availability: string;
    compensation: "volunteer" | "paid" | "equity" | "hybrid";
    hourlyRate?: number;
  };

  // Charges
  charges: {
    hourlyRate: number;
    minimumEngagement: string;
    cancellationPolicy: string;
  };

  // Success Stories
  successStories: {
    pastMentees: number;
    successStories: string;
    notableAchievements: string;
    testimonials: string[];
  };

  // Metrics
  mentorshipMetrics: {
    totalMentees: number;
    sessionsCompleted: number;
    averageRating: number;
    startupsFunded: number;
  };

  // Declaration
  declarationAccepted: boolean;
  signatureURL?: string;
}

// ───────────────────────────────────────────────
// 🌟 INFLUENCER TYPES
// ───────────────────────────────────────────────
export interface InfluencerProfile {
  // Identity Details
  applicantName: string;
  stageName: string;
  dateOfBirth: string;
  nationality: "Indian" | "Other";
  proofOfIdentity: "UID/Aadhaar" | "Passport" | "Voters ID" | "Driving Licence";
  panNumber: string;
  aadhaarNumber: string;
  profilePictureURL?: string;
  panFileURL?: string;
  aadhaarFileURL?: string;
  gstCertificateURL?: string;

  // Address Details
  correspondenceAddress: Address;
  permanentAddress: Address;
  contactDetails: {
    managerPhone: string;
    mobile: string;
    email: string;
    emergencyContact: string;
  };
  proofOfAddressURL?: string;

  // Bank Details
  bankName: string;
  branch: string;
  ifscCode: string;
  bankAccountName: string;
  cancelledChequeURL?: string;

  // Social Media Presence
  socialMedia: SocialMediaData;

  // Content & Collaboration
  contentPreferences: ContentPreferences;

  // Charges
  charges: InfluencerCharges;

  // Portfolio & Metrics
  portfolio: PortfolioData;

  // Performance Metrics
  performanceMetrics: {
    totalFollowers: number;
    averageEngagement: number;
    monthlyReach: number;
    brandDealsCompleted: number;
    totalEarnings: number;
  };

  // Declaration
  declarationAccepted: boolean;
  signatureURL?: string;
}

export interface Address {
  city: string;
  pincode: string;
  state: string;
  country: string;
}

export interface ContactDetails {
  managerPhone: string;
  mobile: string;
  email: string;
  emergencyContact: string;
}

export interface InfluencerCharges {
  instagramPost: number;
  instagramStory: number;
  instagramReel: number;
  youtubeVideo: number;
  twitterPost: number;
  linkedinPost: number;
  eventAppearance: number;
  brandAmbassador: number;
  custom: number;
}

export interface SocialMediaPlatform {
  id: string;
  platform: string;
  handle: string;
  followers: number;
  engagementRate: number;
  link: string;
  ageRange: Record<string, number>;
  primary: boolean;
}

export interface AudienceDemographics {
  ageRange: string;
  gender: string;
  ageGroups: Record<string, number>;
  genderSplit: { male: number; female: number; other: number };
  locations: string[];
  interests: string[];
  languages: string[];
}

export interface SocialMediaData {
  platforms: SocialMediaPlatform[];
  totalFollowers: number;
  averageEngagement: number;
  primaryAudience: string;
  audienceDemographics: AudienceDemographics;
}

export interface ContentPreferences {
  contentCategories: string[];
  brandCategories: string[];
  collaborationTypes: string[];
  pastBrands: string[];
  rateCard: RateCard;
  exclusivity: boolean;
  contentGuidelines: string;
}

export interface RateCard {
  instagramPost: number;
  instagramStory: number;
  instagramReel: number;
  youtubeVideo: number;
  twitterPost: number;
  linkedinPost: number;
  eventAppearance: number;
  brandAmbassador: number;
  custom: number;
}

export interface TopPerformer {
  id: string;
  platform: string;
  contentType: string;
  link: string;
  views: number;
  engagement: number;
  brand?: string;
}

export interface PortfolioData {
  topPerformers: TopPerformer[];
  caseStudies: string;
  awards: string[];
  mediaFeatures: string[];
}

// Combined User Profile Type
export type UserProfile = User & {
  founderProfile?: FounderProfile;
  investorProfile?: InvestorProfile;
  mentorProfile?: MentorProfile;
  influencerProfile?: InfluencerProfile;
};

// For Firestore document
export interface UserDocument {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: UserRole;
  founderProfile?: FounderProfile;
  investorProfile?: InvestorProfile;
  mentorProfile?: MentorProfile;
  influencerProfile?: InfluencerProfile;
  createdAt: Date;
  updatedAt: Date;
}