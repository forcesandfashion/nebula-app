// types/userType.ts

// Define user types
export type UserType = 'founder' | 'investor' | 'mentor' | 'influencer' | null;

// User type display configuration
export interface UserTypeConfig {
  displayName: string;
  color: string;
  icon: string; // lucide-react-native icon name
  description: string;
  gradientColors: [string, string];
  badgeVariant: 'default' | 'secondary' | 'outline' | 'success' | 'warning' | 'destructive';
  statsIcon: string; // For stats display
  welcomeMessage: string;
}

// User type configurations
export const USER_TYPE_CONFIGS: Record<string, UserTypeConfig> = {
  founder: {
    displayName: 'Founder',
    color: '#3b82f6', // Blue-600
    icon: 'users',
    description: 'Startup founder building innovative solutions',
    gradientColors: ['#3b82f6', '#1d4ed8'], // Blue-600 to Blue-700
    badgeVariant: 'default',
    statsIcon: 'business',
    welcomeMessage: 'Build the next unicorn',
  },
  investor: {
    displayName: 'Investor',
    color: '#10b981', // Green-600
    icon: 'trending-up',
    description: 'Investment professional funding promising startups',
    gradientColors: ['#10b981', '#059669'], // Green-600 to Green-700
    badgeVariant: 'success',
    statsIcon: 'money',
    welcomeMessage: 'Discover the next big thing',
  },
  mentor: {
    displayName: 'Mentor',
    color: '#8b5cf6', // Purple-600
    icon: 'award',
    description: 'Experienced professional guiding startups',
    gradientColors: ['#8b5cf6', '#7c3aed'], // Purple-600 to Purple-700
    badgeVariant: 'secondary',
    statsIcon: 'school',
    welcomeMessage: 'Share your wisdom',
  },
  influencer: {
    displayName: 'Influencer',
    color: '#ec4899', // Pink-600
    icon: 'star',
    description: 'Social media influencer building brand presence',
    gradientColors: ['#ec4899', '#db2777'], // Pink-600 to Pink-700
    badgeVariant: 'destructive',
    statsIcon: 'megaphone',
    welcomeMessage: 'Amplify great stories',
  },
};

// Base onboarding data interface for type detection
interface BaseOnboardingData {
  stageName?: string;
  socialMedia?: any;
  professionalTitle?: string;
  mentorshipPreferences?: any;
  investorType?: string;
  investmentPreferences?: any;
  companyName?: string;
  dateOfIncorporation?: string;
  userType?: UserType;
}

/**
 * Determine user type based on data structure
 * Follows the same logic as the web version
 */
export const determineUserType = (data: any): UserType => {
  if (!data) return null;
  
  // First check for explicit userType field
  if (data.userType && USER_TYPE_CONFIGS[data.userType]) {
    return data.userType;
  }
  
  // Fallback logic based on field existence (same as web)
  if (data.stageName && data.socialMedia) return 'influencer';
  if (data.professionalTitle && data.mentorshipPreferences) return 'mentor';
  if (data.investorType && data.investmentPreferences) return 'investor';
  if (data.companyName && data.dateOfIncorporation) return 'founder';
  
  // Check for specific fields from onboarding
  if (data.founderProfile) return 'founder';
  if (data.investorProfile) return 'investor';
  if (data.mentorProfile) return 'mentor';
  if (data.influencerProfile) return 'influencer';
  
  return null;
};

/**
 * Get user type configuration
 */
export const getUserTypeConfig = (userType: UserType): UserTypeConfig | null => {
  if (!userType) return null;
  return USER_TYPE_CONFIGS[userType] || null;
};

/**
 * Get display name for user type
 */
export const getUserTypeDisplayName = (userType: UserType): string => {
  const config = getUserTypeConfig(userType);
  return config?.displayName || 'User';
};

/**
 * Get color for user type
 */
export const getUserTypeColor = (userType: UserType): string => {
  const config = getUserTypeConfig(userType);
  return config?.color || '#6b7280'; // Gray-500 as fallback
};

/**
 * Get gradient colors for user type
 */
export const getUserTypeGradient = (userType: UserType): [string, string] => {
  const config = getUserTypeConfig(userType);
  return config?.gradientColors || ['#6b7280', '#4b5563']; // Gray gradient fallback
};

/**
 * Get icon name for user type
 */
export const getUserTypeIcon = (userType: UserType): string => {
  const config = getUserTypeConfig(userType);
  return config?.icon || 'user';
};

/**
 * Get description for user type
 */
export const getUserTypeDescription = (userType: UserType): string => {
  const config = getUserTypeConfig(userType);
  return config?.description || 'User profile';
};

/**
 * Get badge variant for user type
 */
export const getUserTypeBadgeVariant = (userType: UserType): 'default' | 'secondary' | 'outline' | 'success' | 'warning' | 'destructive' => {
  const config = getUserTypeConfig(userType);
  return config?.badgeVariant || 'secondary';
};

/**
 * Get welcome message for user type
 */
export const getUserTypeWelcomeMessage = (userType: UserType): string => {
  const config = getUserTypeConfig(userType);
  return config?.welcomeMessage || 'Welcome back!';
};

/**
 * Get all user types for selection
 */
export const getAllUserTypes = (): Array<{type: UserType; config: UserTypeConfig}> => {
  return Object.entries(USER_TYPE_CONFIGS)
    .filter(([key]) => key !== null)
    .map(([type, config]) => ({
      type: type as UserType,
      config,
    }));
};

/**
 * Validate if data matches user type
 */
export const validateUserTypeData = (data: any, userType: UserType): boolean => {
  if (!userType) return false;
  
  switch (userType) {
    case 'founder':
      return !!(data.companyName || data.founderProfile);
    case 'investor':
      return !!(data.investorType || data.investmentPreferences || data.investorProfile);
    case 'mentor':
      return !!(data.professionalTitle || data.mentorshipPreferences || data.mentorProfile);
    case 'influencer':
      return !!(data.stageName || data.socialMedia || data.influencerProfile);
    default:
      return false;
  }
};

/**
 * Get stats for user type
 */
export const getUserTypeStats = (userType: UserType, data: any) => {
  if (!userType || !data) return null;

  switch (userType) {
    case 'founder':
      return {
        teamMembers: data.teamMembers?.length || 0,
        companyName: data.companyName,
        pitchReady: !!data.pitchDeckVideo,
        fundingStage: data.fundingStage || 'Pre-Seed',
      };
    case 'investor':
      return {
        totalInvestments: data.trackRecord?.totalInvestments || 0,
        successfulExits: data.trackRecord?.successfulExits || 0,
        currentPortfolio: data.trackRecord?.currentPortfolio || 0,
        ticketSize: data.investmentPreferences?.ticketSize,
      };
    case 'mentor':
      return {
        pastMentees: data.successStories?.pastMentees || 0,
        yearsExperience: data.professionalBackground?.yearsOfExperience || 0,
        hourlyRate: data.charges?.hourlyRate || 0,
        averageRating: data.mentorshipMetrics?.averageRating || 4.5,
      };
    case 'influencer':
      return {
        totalFollowers: data.socialMedia?.totalFollowers || 0,
        averageEngagement: data.socialMedia?.averageEngagement || 0,
        brandDeals: data.contentPreferences?.pastBrands?.length || 0,
        topPlatform: data.socialMedia?.platforms?.[0]?.platform || 'Instagram',
      };
    default:
      return null;
  }
};

/**
 * Get quick actions for user type
 */
export const getUserTypeQuickActions = (userType: UserType) => {
  const baseActions = [
    { icon: 'add', title: 'Connect', route: '/connections' },
    { icon: 'chatbubble', title: 'Messages', route: '/messages' },
    { icon: 'create', title: 'Edit Profile', route: '/profile' },
  ];

  switch (userType) {
    case 'founder':
      return [
        ...baseActions,
        { icon: 'cash', title: 'Funding', route: '/funding' },
        { icon: 'search', title: 'Investors', route: '/investors' },
        { icon: 'school', title: 'Mentors', route: '/mentors' },
      ];
    case 'investor':
      return [
        ...baseActions,
        { icon: 'search', title: 'Discover', route: '/discover' },
        { icon: 'analytics', title: 'Portfolio', route: '/portfolio' },
        { icon: 'trending-up', title: 'Deals', route: '/deals' },
      ];
    case 'mentor':
      return [
        ...baseActions,
        { icon: 'people', title: 'Mentees', route: '/mentees' },
        { icon: 'calendar', title: 'Sessions', route: '/sessions' },
        { icon: 'book', title: 'Resources', route: '/resources' },
      ];
    case 'influencer':
      return [
        ...baseActions,
        { icon: 'megaphone', title: 'Campaigns', route: '/campaigns' },
        { icon: 'stats-chart', title: 'Analytics', route: '/analytics' },
        { icon: 'contract', title: 'Deals', route: '/deals' },
      ];
    default:
      return baseActions;
  }
};

/**
 * Check if user has completed their profile
 */
export const isProfileComplete = (userType: UserType, data: any): boolean => {
  if (!userType || !data) return false;

  const requiredFields = {
    founder: ['applicantName', 'companyName', 'contactDetails'],
    investor: ['applicantName', 'investorType', 'contactDetails'],
    mentor: ['applicantName', 'professionalTitle', 'contactDetails'],
    influencer: ['applicantName', 'stageName', 'contactDetails'],
  };

  const fields = requiredFields[userType] || [];
  return fields.every(field => {
    if (field === 'contactDetails') {
      return data.contactDetails?.email && data.contactDetails?.mobile;
    }
    return !!data[field];
  });
};

/**
 * Get completion percentage for profile
 */
export const getProfileCompletion = (userType: UserType, data: any): number => {
  if (!userType || !data) return 0;

  const requiredFields = {
    founder: [
      'applicantName',
      'companyName',
      'dateOfIncorporation',
      'contactDetails.email',
      'contactDetails.mobile',
      'panNumber',
      'gstNumber',
      'pitchDeckVideo',
      'teamMembers',
    ],
    investor: [
      'applicantName',
      'investorType',
      'contactDetails.email',
      'contactDetails.mobile',
      'investmentPreferences',
      'trackRecord',
    ],
    mentor: [
      'applicantName',
      'professionalTitle',
      'contactDetails.email',
      'contactDetails.mobile',
      'professionalBackground',
      'mentorshipPreferences',
      'charges',
    ],
    influencer: [
      'applicantName',
      'stageName',
      'contactDetails.email',
      'contactDetails.mobile',
      'socialMedia',
      'contentPreferences',
      'portfolio',
    ],
  };

  const fields = requiredFields[userType] || [];
  let completed = 0;

  fields.forEach(field => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      if (data[parent] && data[parent][child]) completed++;
    } else {
      if (data[field]) completed++;
    }
  });

  return Math.round((completed / fields.length) * 100);
};