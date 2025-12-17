import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MentorProfile } from '../../types/user.types';

interface MentorProfileCardProps {
  profile: MentorProfile;
  onEdit?: () => void;
}

const MentorProfileCard: React.FC<MentorProfileCardProps> = ({ profile, onEdit }) => {
  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        {profile.profilePictureURL ? (
          <Image source={{ uri: profile.profilePictureURL }} style={styles.profileImage} />
        ) : (
          <View style={styles.profilePlaceholder}>
            <Text style={styles.profileInitial}>
              {profile.applicantName?.charAt(0) || 'M'}
            </Text>
          </View>
        )}
        <View style={styles.headerInfo}>
          <Text style={styles.name}>{profile.applicantName}</Text>
          <Text style={styles.title}>{profile.professionalTitle}</Text>
          <Text style={styles.role}>Mentor</Text>
        </View>
        {onEdit && (
          <TouchableOpacity style={styles.editButton} onPress={onEdit}>
            <Ionicons name="create-outline" size={20} color="#FFB347" />
          </TouchableOpacity>
        )}
      </View>

      {/* Professional Background */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Professional Background</Text>
        
        <View style={styles.detailRow}>
          <Ionicons name="briefcase-outline" size={18} color="#666" />
          <Text style={styles.detailLabel}>Experience:</Text>
          <Text style={styles.detailValue}>
            {profile.professionalBackground?.yearsOfExperience || 0} years
          </Text>
        </View>

        <View style={styles.detailRow}>
          <Ionicons name="business-outline" size={18} color="#666" />
          <Text style={styles.detailLabel}>Current Position:</Text>
          <Text style={styles.detailValue}>
            {profile.professionalBackground?.currentPosition}
          </Text>
        </View>

        <View style={styles.detailRow}>
          <Ionicons name="business-outline" size={18} color="#666" />
          <Text style={styles.detailLabel}>Company:</Text>
          <Text style={styles.detailValue}>
            {profile.professionalBackground?.currentCompany}
          </Text>
        </View>

        <View style={styles.detailRow}>
          <Ionicons name="school-outline" size={18} color="#666" />
          <Text style={styles.detailLabel}>Education:</Text>
          <Text style={styles.detailValue}>
            {profile.professionalBackground?.educationalBackground}
          </Text>
        </View>
      </View>

      {/* Areas of Expertise */}
      {profile.professionalBackground?.areasOfExpertise && profile.professionalBackground.areasOfExpertise.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Areas of Expertise</Text>
          <View style={styles.tagsContainer}>
            {profile.professionalBackground.areasOfExpertise.map((expertise, index) => (
              <View key={index} style={styles.tag}>
                <Text style={styles.tagText}>{expertise}</Text>
              </View>
            ))}
          </View>
        </View>
      )}

      {/* Mentorship Preferences */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Mentorship Preferences</Text>
        
        {profile.mentorshipPreferences?.areas && profile.mentorshipPreferences.areas.length > 0 && (
          <View style={styles.preferenceItem}>
            <Ionicons name="list-outline" size={18} color="#666" />
            <View style={styles.preferenceContent}>
              <Text style={styles.preferenceLabel}>Focus Areas</Text>
              <View style={styles.tagsContainer}>
                {profile.mentorshipPreferences.areas.slice(0, 5).map((area, index) => (
                  <View key={index} style={[styles.tag, styles.areaTag]}>
                    <Text style={styles.tagText}>{area}</Text>
                  </View>
                ))}
                {profile.mentorshipPreferences.areas.length > 5 && (
                  <Text style={styles.moreTag}>
                    +{profile.mentorshipPreferences.areas.length - 5}
                  </Text>
                )}
              </View>
            </View>
          </View>
        )}

        <View style={styles.preferenceItem}>
          <Ionicons name="time-outline" size={18} color="#666" />
          <View style={styles.preferenceContent}>
            <Text style={styles.preferenceLabel}>Availability</Text>
            <Text style={styles.preferenceValue}>
              {profile.mentorshipPreferences?.availability || 'Flexible'}
            </Text>
          </View>
        </View>

        <View style={styles.preferenceItem}>
          <Ionicons name="cash-outline" size={18} color="#666" />
          <View style={styles.preferenceContent}>
            <Text style={styles.preferenceLabel}>Compensation</Text>
            <Text style={styles.preferenceValue}>
              {profile.mentorshipPreferences?.compensation?.charAt(0).toUpperCase() + 
               profile.mentorshipPreferences?.compensation?.slice(1)}
              {profile.mentorshipPreferences?.hourlyRate && 
               ` ($${profile.mentorshipPreferences.hourlyRate}/hour)`}
            </Text>
          </View>
        </View>

        <View style={styles.preferenceItem}>
          <Ionicons name="calendar-outline" size={18} color="#666" />
          <View style={styles.preferenceContent}>
            <Text style={styles.preferenceLabel}>Meeting Frequency</Text>
            <Text style={styles.preferenceValue}>
              {profile.mentorshipPreferences?.meetingFrequency || 'As needed'}
            </Text>
          </View>
        </View>
      </View>

      {/* Success Stories */}
      {profile.successStories && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Success Stories</Text>
          
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>
                {profile.successStories.pastMentees || 0}
              </Text>
              <Text style={styles.statLabel}>Mentees</Text>
            </View>
            
            {profile.mentorshipMetrics?.averageRating && (
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>
                  {profile.mentorshipMetrics.averageRating.toFixed(1)}
                </Text>
                <Text style={styles.statLabel}>Rating</Text>
              </View>
            )}
            
            {profile.mentorshipMetrics?.sessionsCompleted && (
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>
                  {profile.mentorshipMetrics.sessionsCompleted}
                </Text>
                <Text style={styles.statLabel}>Sessions</Text>
              </View>
            )}
            
            {profile.mentorshipMetrics?.startupsFunded && (
              <View style={styles.statItem}>
                <Text style={styles.statNumber}>
                  {profile.mentorshipMetrics.startupsFunded}
                </Text>
                <Text style={styles.statLabel}>Funded</Text>
              </View>
            )}
          </View>

          {profile.successStories.testimonials && profile.successStories.testimonials.length > 0 && (
            <View style={styles.testimonials}>
              <Text style={styles.subSectionTitle}>Testimonials</Text>
              {profile.successStories.testimonials.slice(0, 2).map((testimonial, index) => (
                <View key={index} style={styles.testimonialItem}>
                  <Ionicons name="quote" size={16} color="#FFB347" />
                  <Text style={styles.testimonialText}>"{testimonial}"</Text>
                </View>
              ))}
              {profile.successStories.testimonials.length > 2 && (
                <Text style={styles.viewMore}>
                  + {profile.successStories.testimonials.length - 2} more testimonials
                </Text>
              )}
            </View>
          )}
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
          <Ionicons name="location-outline" size={18} color="#666" />
          <Text style={styles.contactLabel}>Location:</Text>
          <Text style={styles.contactValue}>
            {profile.correspondenceAddress?.city}, {profile.correspondenceAddress?.state}
          </Text>
        </View>
        {profile.professionalBackground?.linkedinProfile && (
          <View style={styles.contactItem}>
            <Ionicons name="logo-linkedin" size={18} color="#0077B5" />
            <Text style={styles.contactLabel}>LinkedIn:</Text>
            <Text style={styles.contactValue}>
              {profile.professionalBackground.linkedinProfile}
            </Text>
          </View>
        )}
      </View>

      {/* Previous Companies */}
      {profile.professionalBackground?.previousCompanies && 
       profile.professionalBackground.previousCompanies.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Previous Experience</Text>
          <View style={styles.companiesList}>
            {profile.professionalBackground.previousCompanies.slice(0, 3).map((company, index) => (
              <View key={index} style={styles.companyItem}>
                <Ionicons name="business-outline" size={16} color="#666" />
                <Text style={styles.companyText}>{company}</Text>
              </View>
            ))}
            {profile.professionalBackground.previousCompanies.length > 3 && (
              <Text style={styles.viewMore}>
                + {profile.professionalBackground.previousCompanies.length - 3} more companies
              </Text>
            )}
          </View>
        </View>
      )}

      {/* Certifications */}
      {profile.professionalBackground?.certifications && 
       profile.professionalBackground.certifications.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Certifications</Text>
          <View style={styles.certificationsList}>
            {profile.professionalBackground.certifications.slice(0, 3).map((cert, index) => (
              <View key={index} style={styles.certificationItem}>
                <Ionicons name="ribbon-outline" size={16} color="#666" />
                <Text style={styles.certificationText}>{cert}</Text>
              </View>
            ))}
            {profile.professionalBackground.certifications.length > 3 && (
              <Text style={styles.viewMore}>
                + {profile.professionalBackground.certifications.length - 3} more
              </Text>
            )}
          </View>
        </View>
      )}
    </ScrollView>
  );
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
    backgroundColor: '#FFB347',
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
    marginBottom: 4,
  },
  title: {
    fontSize: 16,
    color: '#666',
    marginBottom: 4,
  },
  role: {
    fontSize: 14,
    color: '#FFB347',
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
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  detailLabel: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
    marginRight: 8,
    width: 120,
  },
  detailValue: {
    fontSize: 14,
    color: '#333',
    flex: 1,
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  tag: {
    backgroundColor: 'rgba(255, 179, 71, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  areaTag: {
    backgroundColor: 'rgba(108, 99, 255, 0.1)',
  },
  tagText: {
    fontSize: 12,
    color: '#FFB347',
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
    marginBottom: 4,
  },
  preferenceValue: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statItem: {
    width: '48%',
    backgroundColor: '#F8F9FA',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1A1A2E',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
  subSectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginTop: 16,
    marginBottom: 12,
  },
  testimonials: {
    marginTop: 8,
  },
  testimonialItem: {
    flexDirection: 'row',
    marginBottom: 12,
    backgroundColor: 'rgba(255, 179, 71, 0.05)',
    padding: 12,
    borderRadius: 8,
  },
  testimonialText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
    flex: 1,
    fontStyle: 'italic',
    lineHeight: 20,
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
  companiesList: {
    marginTop: 4,
  },
  companyItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  companyText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  certificationsList: {
    marginTop: 4,
  },
  certificationItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  certificationText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  viewMore: {
    fontSize: 14,
    color: '#FFB347',
    textAlign: 'center',
    marginTop: 12,
  },
});

export default MentorProfileCard;