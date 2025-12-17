import React from 'react';
import { View, Text, StyleSheet, Image, ScrollView, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { InvestorProfile } from '../../types/user.types';

interface InvestorProfileCardProps {
  profile: InvestorProfile;
  onEdit?: () => void;
}

const InvestorProfileCard: React.FC<InvestorProfileCardProps> = ({ profile, onEdit }) => {
  return (
    <ScrollView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        {profile.profilePictureURL ? (
          <Image source={{ uri: profile.profilePictureURL }} style={styles.profileImage} />
        ) : (
          <View style={styles.profilePlaceholder}>
            <Text style={styles.profileInitial}>
              {profile.applicantName?.charAt(0) || 'I'}
            </Text>
          </View>
        )}
        <View style={styles.headerInfo}>
          <Text style={styles.name}>{profile.applicantName}</Text>
          <Text style={styles.company}>{profile.companyName}</Text>
          <Text style={styles.role}>{profile.investorType}</Text>
        </View>
        {onEdit && (
          <TouchableOpacity style={styles.editButton} onPress={onEdit}>
            <Ionicons name="create-outline" size={20} color="#6C63FF" />
          </TouchableOpacity>
        )}
      </View>

      {/* Investment Preferences */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Investment Preferences</Text>
        
        <View style={styles.preferenceItem}>
          <Ionicons name="cash-outline" size={18} color="#666" />
          <View style={styles.preferenceContent}>
            <Text style={styles.preferenceLabel}>Ticket Size</Text>
            <Text style={styles.preferenceValue}>
              ${profile.investmentPreferences?.ticketSize?.min?.toLocaleString()} - 
              ${profile.investmentPreferences?.ticketSize?.max?.toLocaleString()}
            </Text>
          </View>
        </View>

        <View style={styles.preferenceItem}>
          <Ionicons name="business-outline" size={18} color="#666" />
          <View style={styles.preferenceContent}>
            <Text style={styles.preferenceLabel}>Sectors</Text>
            <View style={styles.tagsContainer}>
              {profile.investmentPreferences?.sectors?.slice(0, 5).map((sector, index) => (
                <View key={index} style={styles.tag}>
                  <Text style={styles.tagText}>{sector}</Text>
                </View>
              ))}
              {profile.investmentPreferences?.sectors?.length > 5 && (
                <Text style={styles.moreTag}>
                  +{profile.investmentPreferences.sectors.length - 5}
                </Text>
              )}
            </View>
          </View>
        </View>

        <View style={styles.preferenceItem}>
          <Ionicons name="flag-outline" size={18} color="#666" />
          <View style={styles.preferenceContent}>
            <Text style={styles.preferenceLabel}>Stages</Text>
            <View style={styles.tagsContainer}>
              {profile.investmentPreferences?.stages?.map((stage, index) => (
                <View key={index} style={[styles.tag, styles.stageTag]}>
                  <Text style={styles.tagText}>{stage}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        <View style={styles.preferenceItem}>
          <Ionicons name="globe-outline" size={18} color="#666" />
          <View style={styles.preferenceContent}>
            <Text style={styles.preferenceLabel}>Geography</Text>
            <Text style={styles.preferenceValue}>
              {profile.investmentPreferences?.geography?.join(', ')}
            </Text>
          </View>
        </View>
      </View>

      {/* Track Record */}
      {profile.trackRecord && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Track Record</Text>
          
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>
                {profile.trackRecord.totalInvestments || 0}
              </Text>
              <Text style={styles.statLabel}>Total Investments</Text>
            </View>
            
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>
                {profile.trackRecord.successfulExits || 0}
              </Text>
              <Text style={styles.statLabel}>Successful Exits</Text>
            </View>
            
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>
                {profile.trackRecord.currentPortfolio || 0}
              </Text>
              <Text style={styles.statLabel}>Current Portfolio</Text>
            </View>
            
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>
                ${(profile.trackRecord.averageInvestmentSize || 0).toLocaleString()}
              </Text>
              <Text style={styles.statLabel}>Avg. Investment</Text>
            </View>
          </View>

          {profile.trackRecord.notableInvestments && (
            <View style={styles.notableInvestments}>
              <Text style={styles.subSectionTitle}>Notable Investments</Text>
              {profile.trackRecord.notableInvestments.slice(0, 3).map((investment, index) => (
                <View key={index} style={styles.investmentItem}>
                  <Ionicons name="checkmark-circle-outline" size={16} color="#22C55E" />
                  <Text style={styles.investmentText}>{investment}</Text>
                </View>
              ))}
            </View>
          )}
        </View>
      )}

      {/* Portfolio Performance */}
      {profile.portfolioPerformance && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Portfolio Performance</Text>
          
          <View style={styles.performanceStats}>
            <View style={styles.performanceItem}>
              <Text style={styles.performanceValue}>
                ${(profile.portfolioPerformance.totalInvested || 0).toLocaleString()}
              </Text>
              <Text style={styles.performanceLabel}>Total Invested</Text>
            </View>
            
            <View style={styles.performanceItem}>
              <Text style={styles.performanceValue}>
                {profile.portfolioPerformance.roi || 0}%
              </Text>
              <Text style={styles.performanceLabel}>ROI</Text>
            </View>
            
            <View style={styles.performanceItem}>
              <Text style={styles.performanceValue}>
                {profile.portfolioPerformance.activeInvestments || 0}
              </Text>
              <Text style={styles.performanceLabel}>Active</Text>
            </View>
          </View>
        </View>
      )}

      {/* Contact Information */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Contact Information</Text>
        <View style={styles.contactItem}>
          <Ionicons name="call-outline" size={18} color="#666" />
          <Text style={styles.contactLabel}>Phone:</Text>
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
      </View>

      {/* Additional Preferences */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Additional Preferences</Text>
        <View style={styles.preferencesGrid}>
          <View style={styles.preferenceChip}>
            <Text style={styles.preferenceChipText}>
              {profile.investmentPreferences?.coInvestment ? '✅ Co-Investment' : '❌ Co-Investment'}
            </Text>
          </View>
          <View style={styles.preferenceChip}>
            <Text style={styles.preferenceChipText}>
              {profile.investmentPreferences?.boardSeat ? '✅ Board Seat' : '❌ Board Seat'}
            </Text>
          </View>
          <View style={styles.preferenceChip}>
            <Text style={styles.preferenceChipText}>
              Horizon: {profile.investmentPreferences?.investmentHorizon || 'N/A'}
            </Text>
          </View>
        </View>
      </View>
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
    backgroundColor: '#36D1DC',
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
    color: '#36D1DC',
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
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  tagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 4,
  },
  tag: {
    backgroundColor: 'rgba(108, 99, 255, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  stageTag: {
    backgroundColor: 'rgba(54, 209, 220, 0.1)',
  },
  tagText: {
    fontSize: 12,
    color: '#6C63FF',
    fontWeight: '500',
  },
  moreTag: {
    fontSize: 12,
    color: '#999',
    alignSelf: 'center',
    marginLeft: 4,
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
    fontSize: 24,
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
  notableInvestments: {
    marginTop: 8,
  },
  investmentItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  investmentText: {
    fontSize: 14,
    color: '#666',
    marginLeft: 8,
  },
  performanceStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  performanceItem: {
    alignItems: 'center',
    flex: 1,
  },
  performanceValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1A1A2E',
    marginBottom: 4,
  },
  performanceLabel: {
    fontSize: 12,
    color: '#666',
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
  preferencesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  preferenceChip: {
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    marginRight: 8,
    marginBottom: 8,
  },
  preferenceChipText: {
    fontSize: 12,
    color: '#666',
  },
});

export default InvestorProfileCard;