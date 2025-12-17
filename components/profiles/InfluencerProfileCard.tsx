import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { InfluencerProfile } from '../../types/user.types';

interface InfluencerProfileCardProps {
  profile: InfluencerProfile;
  onEdit?: () => void;
}

const InfluencerProfileCard: React.FC<InfluencerProfileCardProps> = ({ profile, onEdit }) => {
  const handlePlatformLink = (link: string) => {
    Linking.openURL(link).catch(err => console.error('Failed to open link:', err));
  };

  const formatNumber = (num: number): string => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        {profile.profilePictureURL ? (
          <Image source={{ uri: profile.profilePictureURL }} style={styles.profileImage} />
        ) : (
          <View style={styles.profilePlaceholder}>
            <Text style={styles.profileInitial}>
              {profile.stageName?.charAt(0) || profile.applicantName?.charAt(0) || 'I'}
            </Text>
          </View>
        )}
        <View style={styles.headerInfo}>
          <Text style={styles.name}>{profile.stageName || profile.applicantName}</Text>
          <Text style={styles.realName}>
            {profile.stageName && profile.applicantName !== profile.stageName 
              ? `(${profile.applicantName})` 
              : ''}
          </Text>
          <Text style={styles.role}>Influencer</Text>
        </View>
        {onEdit && (
          <TouchableOpacity style={styles.editButton} onPress={onEdit}>
            <Ionicons name="create-outline" size={20} color="#FF6584" />
          </TouchableOpacity>
        )}
      </View>

      {/* Performance Metrics */}
      {profile.performanceMetrics && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Performance Metrics</Text>
          
          <View style={styles.metricsGrid}>
            <View style={styles.metricItem}>
              <Text style={styles.metricNumber}>
                {formatNumber(profile.performanceMetrics.totalFollowers || 0)}
              </Text>
              <Text style={styles.metricLabel}>Total Followers</Text>
            </View>
            
            <View style={styles.metricItem}>
              <Text style={styles.metricNumber}>
                {profile.performanceMetrics.averageEngagement?.toFixed(1) || 0}%
              </Text>
              <Text style={styles.metricLabel}>Engagement Rate</Text>
            </View>
            
            <View style={styles.metricItem}>
              <Text style={styles.metricNumber}>
                {profile.performanceMetrics.brandDealsCompleted || 0}
              </Text>
              <Text style={styles.metricLabel}>Brand Deals</Text>
            </View>
            
            <View style={styles.metricItem}>
              <Text style={styles.metricNumber}>
                ${(profile.performanceMetrics.totalEarnings || 0).toLocaleString()}
              </Text>
              <Text style={styles.metricLabel}>Total Earnings</Text>
            </View>
          </View>
        </View>
      )}

      {/* Social Media Platforms */}
      {profile.socialMedia?.platforms && profile.socialMedia.platforms.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Social Media Platforms</Text>
          
          {profile.socialMedia.platforms.map((platform) => (
            <TouchableOpacity
              key={platform.id}
              style={styles.platformItem}
              onPress={() => handlePlatformLink(platform.link)}
            >
              <View style={styles.platformIcon}>
                {getPlatformIcon(platform.platform)}
              </View>
              
              <View style={styles.platformInfo}>
                <Text style={styles.platformName}>{platform.platform}</Text>
                <Text style={styles.platformHandle}>@{platform.handle}</Text>
              </View>
              
              <View style={styles.platformStats}>
                <Text style={styles.platformFollowers}>
                  {formatNumber(platform.followers || 0)}
                </Text>
                <Text style={styles.platformEngagement}>
                  {platform.engagementRate?.toFixed(1) || 0}% engagement
                </Text>
              </View>
              
              {platform.primary && (
                <View style={styles.primaryBadge}>
                  <Text style={styles.primaryBadgeText}>Primary</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Audience Demographics */}
      {profile.socialMedia?.audienceDemographics && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Audience Demographics</Text>
          
          {profile.socialMedia.audienceDemographics.genderSplit && (
            <View style={styles.demographicItem}>
              <Ionicons name="people-outline" size={18} color="#666" />
              <View style={styles.demographicContent}>
                <Text style={styles.demographicLabel}>Gender Split</Text>
                <View style={styles.genderBars}>
                  <View style={styles.genderBarContainer}>
                    <Text style={styles.genderLabel}>Male</Text>
                    <View style={styles.genderBarBackground}>
                      <View 
                        style={[
                          styles.genderBar, 
                          { 
                            width: `${profile.socialMedia.audienceDemographics.genderSplit.male || 0}%`,
                            backgroundColor: '#36D1DC'
                          }
                        ]} 
                      />
                    </View>
                    <Text style={styles.genderPercentage}>
                      {profile.socialMedia.audienceDemographics.genderSplit.male || 0}%
                    </Text>
                  </View>
                  
                  <View style={styles.genderBarContainer}>
                    <Text style={styles.genderLabel}>Female</Text>
                    <View style={styles.genderBarBackground}>
                      <View 
                        style={[
                          styles.genderBar, 
                          { 
                            width: `${profile.socialMedia.audienceDemographics.genderSplit.female || 0}%`,
                            backgroundColor: '#FF6584'
                          }
                        ]} 
                      />
                    </View>
                    <Text style={styles.genderPercentage}>
                      {profile.socialMedia.audienceDemographics.genderSplit.female || 0}%
                    </Text>
                  </View>
                  
                  <View style={styles.genderBarContainer}>
                    <Text style={styles.genderLabel}>Other</Text>
                    <View style={styles.genderBarBackground}>
                      <View 
                        style={[
                          styles.genderBar, 
                          { 
                            width: `${profile.socialMedia.audienceDemographics.genderSplit.other || 0}%`,
                            backgroundColor: '#6C63FF'
                          }
                        ]} 
                      />
                    </View>
                    <Text style={styles.genderPercentage}>
                      {profile.socialMedia.audienceDemographics.genderSplit.other || 0}%
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          )}

          {profile.socialMedia.audienceDemographics.ageGroups && (
            <View style={styles.demographicItem}>
              <Ionicons name="calendar-outline" size={18} color="#666" />
              <View style={styles.demographicContent}>
                <Text style={styles.demographicLabel}>Age Groups</Text>
                <View style={styles.ageGroups}>
                  {Object.entries(profile.socialMedia.audienceDemographics.ageGroups || {}).map(([age, percentage]) => (
                    <View key={age} style={styles.ageGroupItem}>
                      <Text style={styles.ageGroupLabel}>{age}</Text>
                      <View style={styles.ageBarBackground}>
                        <View 
                          style={[
                            styles.ageBar,
                            { width: `${percentage}%` }
                          ]}
                        />
                      </View>
                      <Text style={styles.ageGroupPercentage}>{percentage}%</Text>
                    </View>
                  ))}
                </View>
              </View>
            </View>
          )}

          {profile.socialMedia.audienceDemographics.interests && 
           profile.socialMedia.audienceDemographics.interests.length > 0 && (
            <View style={styles.demographicItem}>
              <Ionicons name="heart-outline" size={18} color="#666" />
              <View style={styles.demographicContent}>
                <Text style={styles.demographicLabel}>Top Interests</Text>
                <View style={styles.interestsContainer}>
                  {profile.socialMedia.audienceDemographics.interests.slice(0, 5).map((interest, index) => (
                    <View key={index} style={styles.interestTag}>
                      <Text style={styles.interestText}>{interest}</Text>
                    </View>
                  ))}
                  {profile.socialMedia.audienceDemographics.interests.length > 5 && (
                    <Text style={styles.moreTag}>
                      +{profile.socialMedia.audienceDemographics.interests.length - 5}
                    </Text>
                  )}
                </View>
              </View>
            </View>
          )}
        </View>
      )}

      {/* Content Preferences */}
      {profile.contentPreferences && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Content Preferences</Text>
          
          {profile.contentPreferences.contentCategories && 
           profile.contentPreferences.contentCategories.length > 0 && (
            <View style={styles.preferenceItem}>
              <Ionicons name="videocam-outline" size={18} color="#666" />
              <View style={styles.preferenceContent}>
                <Text style={styles.preferenceLabel}>Content Categories</Text>
                <View style={styles.tagsContainer}>
                  {profile.contentPreferences.contentCategories.slice(0, 5).map((category, index) => (
                    <View key={index} style={styles.categoryTag}>
                      <Text style={styles.tagText}>{category}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </View>
          )}

          {profile.contentPreferences.brandCategories && 
           profile.contentPreferences.brandCategories.length > 0 && (
            <View style={styles.preferenceItem}>
              <Ionicons name="briefcase-outline" size={18} color="#666" />
              <View style={styles.preferenceContent}>
                <Text style={styles.preferenceLabel}>Brand Categories</Text>
                <View style={styles.tagsContainer}>
                  {profile.contentPreferences.brandCategories.slice(0, 5).map((brand, index) => (
                    <View key={index} style={styles.brandTag}>
                      <Text style={styles.tagText}>{brand}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </View>
          )}

          {profile.contentPreferences.pastBrands && 
           profile.contentPreferences.pastBrands.length > 0 && (
            <View style={styles.preferenceItem}>
              <Ionicons name="checkmark-circle-outline" size={18} color="#666" />
              <View style={styles.preferenceContent}>
                <Text style={styles.preferenceLabel}>Past Collaborations</Text>
                <View style={styles.brandsList}>
                  {profile.contentPreferences.pastBrands.slice(0, 3).map((brand, index) => (
                    <View key={index} style={styles.brandItem}>
                      <Ionicons name="checkmark" size={14} color="#22C55E" />
                      <Text style={styles.brandText}>{brand}</Text>
                    </View>
                  ))}
                  {profile.contentPreferences.pastBrands.length > 3 && (
                    <Text style={styles.viewMore}>
                      + {profile.contentPreferences.pastBrands.length - 3} more brands
                    </Text>
                  )}
                </View>
              </View>
            </View>
          )}
        </View>
      )}

      {/* Rate Card */}
      {profile.charges && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Rate Card</Text>
          
          <View style={styles.rateCardGrid}>
            {profile.charges.instagramPost > 0 && (
              <View style={styles.rateItem}>
                <Text style={styles.rateType}>Instagram Post</Text>
                <Text style={styles.rateAmount}>${profile.charges.instagramPost}</Text>
              </View>
            )}
            
            {profile.charges.instagramStory > 0 && (
              <View style={styles.rateItem}>
                <Text style={styles.rateType}>Instagram Story</Text>
                <Text style={styles.rateAmount}>${profile.charges.instagramStory}</Text>
              </View>
            )}
            
            {profile.charges.instagramReel > 0 && (
              <View style={styles.rateItem}>
                <Text style={styles.rateType}>Instagram Reel</Text>
                <Text style={styles.rateAmount}>${profile.charges.instagramReel}</Text>
              </View>
            )}
            
            {profile.charges.youtubeVideo > 0 && (
              <View style={styles.rateItem}>
                <Text style={styles.rateType}>YouTube Video</Text>
                <Text style={styles.rateAmount}>${profile.charges.youtubeVideo}</Text>
              </View>
            )}
            
            {profile.charges.eventAppearance > 0 && (
              <View style={styles.rateItem}>
                <Text style={styles.rateType}>Event Appearance</Text>
                <Text style={styles.rateAmount}>${profile.charges.eventAppearance}</Text>
              </View>
            )}
            
            {profile.charges.custom > 0 && (
              <View style={styles.rateItem}>
                <Text style={styles.rateType}>Custom Package</Text>
                <Text style={styles.rateAmount}>${profile.charges.custom}+</Text>
              </View>
            )}
          </View>
        </View>
      )}

      {/* Contact Information */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Contact Information</Text>
        <View style={styles.contactItem}>
          <Ionicons name="call-outline" size={18} color="#666" />
          <Text style={styles.contactLabel}>Mobile:</Text>
          <Text style={styles.contactValue}>{profile.contactDetails?.mobile}</Text>
        </View>
        <View style={styles.contactItem}>
          <Ionicons name="mail-outline" size={18} color="#666" />
          <Text style={styles.contactLabel}>Email:</Text>
          <Text style={styles.contactValue}>{profile.contactDetails?.email}</Text>
        </View>
        <View style={styles.contactItem}>
          <Ionicons name="person-outline" size={18} color="#666" />
          <Text style={styles.contactLabel}>Manager:</Text>
          <Text style={styles.contactValue}>{profile.contactDetails?.managerPhone}</Text>
        </View>
      </View>
    </ScrollView>
  );
};

// Helper function to get platform icons
const getPlatformIcon = (platform: string) => {
  const platformLower = platform.toLowerCase();
  
  if (platformLower.includes('instagram')) {
    return <Ionicons name="logo-instagram" size={24} color="#E4405F" />;
  } else if (platformLower.includes('youtube')) {
    return <Ionicons name="logo-youtube" size={24} color="#FF0000" />;
  } else if (platformLower.includes('tiktok')) {
    return <Ionicons name="logo-tiktok" size={24} color="#000000" />;
  } else if (platformLower.includes('twitter') || platformLower.includes('x')) {
    return <Ionicons name="logo-twitter" size={24} color="#1DA1F2" />;
  } else if (platformLower.includes('linkedin')) {
    return <Ionicons name="logo-linkedin" size={24} color="#0077B5" />;
  } else if (platformLower.includes('facebook')) {
    return <Ionicons name="logo-facebook" size={24} color="#1877F2" />;
  } else {
    return <Ionicons name="globe-outline" size={24} color="#666" />;
  }
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    padding: 20,
    backgroundColor: '#F8F9FA',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  profileImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginRight: 16,
  },
  profilePlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#FF6584',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  profileInitial: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  headerInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1A1A2E',
    marginBottom: 2,
  },
  realName: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  role: {
    fontSize: 14,
    color: '#FF6584',
    fontWeight: '500',
  },
  editButton: {
    padding: 8,
  },
  section: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#F0F0F0',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1A1A2E',
    marginBottom: 16,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  metricItem: {
    width: '48%',
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    alignItems: 'center',
  },
  metricNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1A1A2E',
    marginBottom: 4,
  },
  metricLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  platformItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
  },
  platformIcon: {
    marginRight: 12,
  },
  platformInfo: {
    flex: 1,
  },
  platformName: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333',
    marginBottom: 2,
  },
  platformHandle: {
    fontSize: 12,
    color: '#666',
  },
  platformStats: {
    alignItems: 'flex-end',
    marginRight: 8,
  },
  platformFollowers: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  platformEngagement: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  primaryBadge: {
    backgroundColor: 'rgba(255, 101, 132, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  primaryBadgeText: {
    fontSize: 10,
    color: '#FF6584',
    fontWeight: '600',
  },
  demographicItem: {
    flexDirection: 'row',
    marginBottom: 20,
  },
  demographicContent: {
    flex: 1,
    marginLeft: 12,
  },
  demographicLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    fontWeight: '500',
  },
  genderBars: {
    marginTop: 4,
  },
  genderBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  genderLabel: {
    fontSize: 12,
    color: '#666',
    width: 50,
  },
  genderBarBackground: {
    flex: 1,
    height: 8,
    backgroundColor: '#F0F0F0',
    borderRadius: 4,
    marginHorizontal: 8,
    overflow: 'hidden',
  },
  genderBar: {
    height: '100%',
    borderRadius: 4,
  },
  genderPercentage: {
    fontSize: 12,
    color: '#666',
    width: 35,
    textAlign: 'right',
  },
  ageGroups: {
    marginTop: 4,
  },
  ageGroupItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  ageGroupLabel: {
    fontSize: 12,
    color: '#666',
    width: 50,
  },
  ageBarBackground: {
    flex: 1,
    height: 8,
    backgroundColor: '#F0F0F0',
    borderRadius: 4,
    marginHorizontal: 8,
    overflow: 'hidden',
  },
  ageBar: {
    height: '100%',
    backgroundColor: '#FF6584',
    borderRadius: 4,
  },
  ageGroupPercentage: {
    fontSize: 12,
    color: '#666',
    width: 35,
    textAlign: 'right',
  },
  interestsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  interestTag: {
    backgroundColor: 'rgba(255, 101, 132, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  interestText: {
    fontSize: 12,
    color: '#FF6584',
    fontWeight: '500',
  },
  moreTag: {
    fontSize: 12,
    color: '#999',
    alignSelf: 'center',
    marginLeft: 4,
  },
  preferenceItem: {
    flexDirection: 'row',
    marginBottom: 16,
  },
  preferenceContent: {
    flex: 1,
    marginLeft: 12,
  },
  preferenceLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    fontWeight: '500',
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  categoryTag: {
    backgroundColor: 'rgba(108, 99, 255, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  brandTag: {
    backgroundColor: 'rgba(54, 209, 220, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  tagText: {
    fontSize: 12,
    color: '#6C63FF',
    fontWeight: '500',
  },
  brandsList: {
    marginTop: 4,
  },
  brandItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  brandText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 6,
  },
  viewMore: {
    fontSize: 14,
    color: '#FF6584',
    textAlign: 'center',
    marginTop: 12,
  },
  rateCardGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  rateItem: {
    width: '48%',
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    alignItems: 'center',
  },
  rateType: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
    textAlign: 'center',
  },
  rateAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1A1A2E',
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  contactLabel: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
    marginRight: 8,
    width: 80,
  },
  contactValue: {
    fontSize: 14,
    color: '#333',
    flex: 1,
  },
});

export default InfluencerProfileCard;