import React from 'react';
import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { FounderProfile } from '../../types/user.types';

interface FounderProfileCardProps {
  profile: FounderProfile;
  onEdit?: () => void;
}

const FounderProfileCard: React.FC<FounderProfileCardProps> = ({ profile, onEdit }) => {
  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        {profile.profilePictureURL ? (
          <Image source={{ uri: profile.profilePictureURL }} style={styles.profileImage} />
        ) : (
          <View style={styles.profilePlaceholder}>
            <Text style={styles.profileInitial}>
              {profile.applicantName?.charAt(0) || 'F'}
            </Text>
          </View>
        )}
        <View style={styles.headerInfo}>
          <Text style={styles.name}>{profile.applicantName}</Text>
          <Text style={styles.company}>{profile.companyName}</Text>
          <Text style={styles.role}>Startup Founder</Text>
        </View>
        {onEdit && (
          <TouchableOpacity style={styles.editButton} onPress={onEdit}>
            <Ionicons name="create-outline" size={20} color="#6C63FF" />
          </TouchableOpacity>
        )}
      </View>

      {/* Company Details */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Company Details</Text>
        <View style={styles.detailRow}>
          <Ionicons name="business-outline" size={18} color="#666" />
          <Text style={styles.detailLabel}>Company:</Text>
          <Text style={styles.detailValue}>{profile.companyName}</Text>
        </View>
        <View style={styles.detailRow}>
          <Ionicons name="calendar-outline" size={18} color="#666" />
          <Text style={styles.detailLabel}>Incorporation Date:</Text>
          <Text style={styles.detailValue}>{profile.dateOfIncorporation}</Text>
        </View>
        <View style={styles.detailRow}>
          <Ionicons name="flag-outline" size={18} color="#666" />
          <Text style={styles.detailLabel}>Nationality:</Text>
          <Text style={styles.detailValue}>{profile.nationality}</Text>
        </View>
      </View>

      {/* Contact Information */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Contact Information</Text>
        <View style={styles.detailRow}>
          <Ionicons name="call-outline" size={18} color="#666" />
          <Text style={styles.detailLabel}>Mobile:</Text>
          <Text style={styles.detailValue}>{profile.contactDetails?.mobile}</Text>
        </View>
        <View style={styles.detailRow}>
          <Ionicons name="mail-outline" size={18} color="#666" />
          <Text style={styles.detailLabel}>Email:</Text>
          <Text style={styles.detailValue}>{profile.contactDetails?.email}</Text>
        </View>
        <View style={styles.detailRow}>
          <Ionicons name="location-outline" size={18} color="#666" />
          <Text style={styles.detailLabel}>Location:</Text>
          <Text style={styles.detailValue}>
            {profile.correspondenceAddress?.city}, {profile.correspondenceAddress?.state}
          </Text>
        </View>
      </View>

      {/* Business Information */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Business Information</Text>
        <View style={styles.detailRow}>
          <Ionicons name="card-outline" size={18} color="#666" />
          <Text style={styles.detailLabel}>PAN:</Text>
          <Text style={styles.detailValue}>{profile.panNumber}</Text>
        </View>
        <View style={styles.detailRow}>
          <Ionicons name="document-outline" size={18} color="#666" />
          <Text style={styles.detailLabel}>GST:</Text>
          <Text style={styles.detailValue}>{profile.gstNumber}</Text>
        </View>
        {profile.fundingStage && (
          <View style={styles.detailRow}>
            <Ionicons name="trending-up-outline" size={18} color="#666" />
            <Text style={styles.detailLabel}>Funding Stage:</Text>
            <Text style={styles.detailValue}>{profile.fundingStage}</Text>
          </View>
        )}
      </View>

      {/* Team Members */}
      {profile.teamMembers && profile.teamMembers.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Team ({profile.teamMembers.length})</Text>
          {profile.teamMembers.slice(0, 3).map((member, index) => (
            <View key={member.id} style={styles.teamMember}>
              <View style={styles.memberAvatar}>
                <Text style={styles.memberInitial}>{member.name.charAt(0)}</Text>
              </View>
              <View style={styles.memberInfo}>
                <Text style={styles.memberName}>{member.name}</Text>
                <Text style={styles.memberRole}>{member.role}</Text>
              </View>
              <View style={[
                styles.accessBadge,
                member.accessLevel === 'admin' && styles.accessAdmin,
                member.accessLevel === 'edit' && styles.accessEdit,
              ]}>
                <Text style={styles.accessText}>{member.accessLevel}</Text>
              </View>
            </View>
          ))}
          {profile.teamMembers.length > 3 && (
            <Text style={styles.viewMore}>+ {profile.teamMembers.length - 3} more members</Text>
          )}
        </View>
      )}

      {/* Pitch Deck */}
      {profile.pitchDeckDescription && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Pitch Deck</Text>
          <Text style={styles.pitchDescription}>{profile.pitchDeckDescription}</Text>
          {profile.pitchDeckVideoURL && (
            <TouchableOpacity style={styles.videoButton}>
              <Ionicons name="play-circle-outline" size={20} color="#6C63FF" />
              <Text style={styles.videoButtonText}>Watch Pitch Video</Text>
            </TouchableOpacity>
          )}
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
    backgroundColor: '#6C63FF',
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
  company: {
    fontSize: 16,
    color: '#666',
    marginBottom: 4,
  },
  role: {
    fontSize: 14,
    color: '#6C63FF',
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
  teamMember: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
  },
  memberAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E0E0E0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  memberInitial: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#666',
  },
  memberInfo: {
    flex: 1,
  },
  memberName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
  },
  memberRole: {
    fontSize: 12,
    color: '#666',
  },
  accessBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: '#F0F0F0',
  },
  accessAdmin: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
  },
  accessEdit: {
    backgroundColor: 'rgba(34, 197, 94, 0.1)',
  },
  accessText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#666',
  },
  viewMore: {
    fontSize: 14,
    color: '#6C63FF',
    textAlign: 'center',
    marginTop: 12,
  },
  pitchDescription: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 16,
  },
  videoButton: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: 'rgba(108, 99, 255, 0.1)',
    borderRadius: 8,
  },
  videoButtonText: {
    marginLeft: 8,
    fontSize: 14,
    color: '#6C63FF',
    fontWeight: '500',
  },
});

export default FounderProfileCard;