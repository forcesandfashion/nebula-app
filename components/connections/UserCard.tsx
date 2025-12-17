// components/connections/UserCard.tsx
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
} from 'react-native';
import { MessageCircle, User } from 'lucide-react-native';
import { Badge } from '../ui/Badge';
import { Card } from '../ui/Card';

export type ConnectionStatus = 'connected' | 'pending' | 'none';

interface UserCardProps {
  userId: string;
  name: string;
  role: string;
  email: string;
  profileImage?: string;
  summary?: string;
  connectionStatus?: ConnectionStatus;
  isSender?: boolean;
  onConnect?: () => void;
  onAccept?: () => void;
  onReject?: () => void;
  onMessage?: () => void;
  isLoading?: boolean;
}

export const UserCard: React.FC<UserCardProps> = ({
  userId,
  name,
  role,
  email,
  profileImage,
  summary,
  connectionStatus = 'none',
  isSender = false,
  onConnect,
  onAccept,
  onReject,
  onMessage,
  isLoading = false,
}) => {
  const getRoleColor = () => {
    switch (role) {
      case 'Founder':
        return {
          backgroundColor: '#dbeafe',
          textColor: '#1e40af',
          badgeVariant: 'secondary' as const,
        };
      case 'Mentor':
        return {
          backgroundColor: '#f3e8ff',
          textColor: '#7c3aed',
          badgeVariant: 'secondary' as const,
        };
      case 'Investor':
        return {
          backgroundColor: '#dcfce7',
          textColor: '#166534',
          badgeVariant: 'success' as const,
        };
      case 'Influencer':
        return {
          backgroundColor: '#fce7f3',
          textColor: '#be185d',
          badgeVariant: 'destructive' as const,
        };
      default:
        return {
          backgroundColor: '#f3f4f6',
          textColor: '#374151',
          badgeVariant: 'secondary' as const,
        };
    }
  };

  const roleColors = getRoleColor();

  return (
    <Card style={styles.container}>
      {/* Header Section */}
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          {profileImage ? (
            <Image source={{ uri: profileImage }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatarPlaceholder, { backgroundColor: roleColors.backgroundColor }]}>
              <User size={24} color={roleColors.textColor} />
            </View>
          )}
        </View>
        <View style={styles.userInfo}>
          <Text style={styles.name} numberOfLines={1}>{name}</Text>
          <Text style={styles.email} numberOfLines={1}>{email}</Text>
          <Badge
            variant={roleColors.badgeVariant}
            style={[styles.roleBadge, { backgroundColor: roleColors.backgroundColor }]}
            textStyle={{ color: roleColors.textColor }}
          >
            {role}
          </Badge>
        </View>
      </View>

      {/* Summary Section */}
      {summary && (
        <View style={styles.summaryContainer}>
          <Text style={styles.summary} numberOfLines={2}>
            {summary}
          </Text>
        </View>
      )}

      {/* Actions Section */}
      <View style={styles.actionsContainer}>
        {/* Message Button (only for connected users) */}
        {connectionStatus === 'connected' && onMessage && (
          <TouchableOpacity
            style={[styles.messageButton, { backgroundColor: '#3b82f6' }]}
            onPress={onMessage}
            disabled={isLoading}
          >
            <MessageCircle size={16} color="#ffffff" />
            <Text style={styles.messageButtonText}>Message</Text>
          </TouchableOpacity>
        )}

        {/* Connection Status Actions */}
        <View style={styles.connectionActions}>
          {connectionStatus === 'none' && onConnect && (
            <TouchableOpacity
              style={[styles.connectButton, { backgroundColor: '#10b981' }]}
              onPress={onConnect}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator size="small" color="#ffffff" />
              ) : (
                <Text style={styles.connectButtonText}>Send Request</Text>
              )}
            </TouchableOpacity>
          )}

          {connectionStatus === 'pending' && !isSender && onAccept && onReject && (
            <View style={styles.pendingActions}>
              <TouchableOpacity
                style={[styles.actionButton, styles.acceptButton]}
                onPress={onAccept}
                disabled={isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator size="small" color="#ffffff" />
                ) : (
                  <Text style={styles.actionButtonText}>Accept</Text>
                )}
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionButton, styles.rejectButton]}
                onPress={onReject}
                disabled={isLoading}
              >
                <Text style={[styles.actionButtonText, styles.rejectButtonText]}>Reject</Text>
              </TouchableOpacity>
            </View>
          )}

          {connectionStatus === 'pending' && isSender && (
            <View style={styles.sentRequestContainer}>
              <View style={styles.sentRequestBadge}>
                <View style={styles.pulseDot} />
                <Text style={styles.sentRequestText}>Request Sent</Text>
              </View>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={onReject}
                disabled={isLoading}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
            </View>
          )}

          {connectionStatus === 'connected' && (
            <Badge variant="outline" style={styles.connectedBadge}>
              <Text style={styles.connectedText}>Connected</Text>
            </Badge>
          )}
        </View>
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  avatarContainer: {
    marginRight: 12,
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  avatarPlaceholder: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  userInfo: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },
  email: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 8,
  },
  roleBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  summaryContainer: {
    marginBottom: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
  summary: {
    fontSize: 14,
    color: '#4b5563',
    lineHeight: 20,
  },
  actionsContainer: {
    gap: 12,
  },
  messageButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 10,
    borderRadius: 8,
  },
  messageButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '500',
  },
  connectionActions: {
    minHeight: 40,
  },
  connectButton: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  connectButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '500',
  },
  pendingActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  acceptButton: {
    backgroundColor: '#10b981',
  },
  rejectButton: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#ffffff',
  },
  rejectButtonText: {
    color: '#ef4444',
  },
  sentRequestContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#dbeafe',
    padding: 12,
    borderRadius: 8,
  },
  sentRequestBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  pulseDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#3b82f6',
  },
  sentRequestText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#1e40af',
  },
  cancelButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#ef4444',
  },
  connectedBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderColor: '#10b981',
  },
  connectedText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#10b981',
  },
});