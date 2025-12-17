// components/notifications/NotificationItem.tsx
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import { 
  UserPlus, 
  CheckCircle, 
  MessageSquare,
  XCircle,
  Bell,
} from 'lucide-react-native';

export type NotificationType = 
  | 'connection_request' 
  | 'connection_accepted' 
  | 'message' 
  | 'system';

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: any;
  read: boolean;
  createdAt: number;
}

interface NotificationItemProps {
  notification: Notification;
  onPress: () => void;
  onAccept?: () => void;
  onReject?: () => void;
  onMarkAsRead: () => void;
}

export const NotificationItem: React.FC<NotificationItemProps> = ({
  notification,
  onPress,
  onAccept,
  onReject,
  onMarkAsRead,
}) => {
  const getIcon = () => {
    switch (notification.type) {
      case 'connection_request':
        return <UserPlus size={20} color="#3b82f6" />;
      case 'connection_accepted':
        return <CheckCircle size={20} color="#10b981" />;
      case 'message':
        return <MessageSquare size={20} color="#8b5cf6" />;
      default:
        return <Bell size={20} color="#6b7280" />;
    }
  };

  const getActions = () => {
    if (notification.type === 'connection_request' && !notification.read) {
      return (
        <View style={styles.actions}>
          {onAccept && (
            <TouchableOpacity
              style={[styles.actionButton, styles.acceptButton]}
              onPress={onAccept}
            >
              <CheckCircle size={16} color="#ffffff" />
              <Text style={styles.actionButtonText}>Accept</Text>
            </TouchableOpacity>
          )}
          {onReject && (
            <TouchableOpacity
              style={[styles.actionButton, styles.rejectButton]}
              onPress={onReject}
            >
              <XCircle size={16} color="#ffffff" />
              <Text style={styles.actionButtonText}>Reject</Text>
            </TouchableOpacity>
          )}
        </View>
      );
    }
    return null;
  };

  return (
    <TouchableOpacity
      style={[
        styles.container,
        !notification.read && styles.unreadContainer,
      ]}
      onPress={() => {
        onPress();
        if (!notification.read) {
          onMarkAsRead();
        }
      }}
      activeOpacity={0.7}
    >
      <View style={styles.iconContainer}>
        {getIcon()}
      </View>
      <View style={styles.content}>
        <Text style={styles.title}>{notification.title}</Text>
        <Text style={styles.message}>{notification.message}</Text>
        <Text style={styles.time}>
          {new Date(notification.createdAt).toLocaleDateString()} • 
          {new Date(notification.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </Text>
        {getActions()}
      </View>
      {!notification.read && <View style={styles.unreadDot} />}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    padding: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  unreadContainer: {
    backgroundColor: '#f8fafc',
  },
  iconContainer: {
    marginRight: 12,
    justifyContent: 'center',
  },
  content: {
    flex: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  message: {
    fontSize: 14,
    color: '#4b5563',
    marginBottom: 8,
    lineHeight: 20,
  },
  time: {
    fontSize: 12,
    color: '#9ca3af',
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#3b82f6',
    marginLeft: 8,
    alignSelf: 'center',
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
  },
  acceptButton: {
    backgroundColor: '#10b981',
  },
  rejectButton: {
    backgroundColor: '#ef4444',
  },
  actionButtonText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#ffffff',
  },
});