// components/ui/UserTypeBadge.tsx
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ViewStyle, TextStyle } from 'react-native';
import { User, Users, TrendingUp, Award, Star, Briefcase, Building, Users as UsersIcon, Zap } from 'lucide-react-native';
import { Badge } from './Badge';
// import {
//   UserType,
//   getUserTypeConfig,
 
// } from '../../types/userType';
import { UserType} from '@/types/onboarding';
import { getUserTypeConfig } from '@/types/userType';
import { Clock } from 'lucide-react-native';

interface UserTypeBadgeProps {
  userType: UserType;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
  showText?: boolean;
  onPress?: () => void;
  style?: ViewStyle;
  textStyle?: TextStyle;
  variant?: 'default' | 'solid' | 'outline';
}

export const UserTypeBadge: React.FC<UserTypeBadgeProps> = ({
  userType,
  size = 'md',
  showIcon = true,
  showText = true,
  onPress,
  style,
  textStyle,
  variant = 'default',
}) => {
  const config = getUserTypeConfig(userType);
  if (!config) return null;

  // Choose icon based on user type
  const renderIcon = () => {
    const iconSize = size === 'sm' ? 12 : size === 'lg' ? 16 : 14;
    const iconColor = variant === 'solid' ? '#ffffff' : config.color;

    switch (userType) {
      case 'founder':
        return <Users size={iconSize} color={iconColor} />;
      case 'investor':
        return <TrendingUp size={iconSize} color={iconColor} />;
      case 'mentor':
        return <Award size={iconSize} color={iconColor} />;
      case 'influencer':
        return <Star size={iconSize} color={iconColor} />;
      default:
        return <User size={iconSize} color={iconColor} />;
    }
  };

  // Choose badge variant based on props
  const getBadgeVariant = () => {
    if (variant === 'solid') return 'default';
    if (variant === 'outline') return 'outline';
    return config.badgeVariant;
  };

  const badgeVariant = getBadgeVariant();

  const badgeContent = (
    <View style={styles.content}>
      {showIcon && <View style={styles.iconContainer}>{renderIcon()}</View>}
      {showText && (
        <Text 
          style={[
            styles.text, 
            variant === 'solid' ? styles.solidText : { color: config.color },
            textStyle
          ]}
        >
          {config.displayName}
        </Text>
      )}
    </View>
  );

  const badgeStyle = [
    styles.badge,
    styles[`badge${size.charAt(0).toUpperCase() + size.slice(1)}`],
    variant === 'solid' && { backgroundColor: config.color, borderColor: config.color },
    style,
  ];

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} activeOpacity={0.7}>
        <Badge
          variant={badgeVariant}
          style={badgeStyle}
          textStyle={textStyle}
        >
          {badgeContent}
        </Badge>
      </TouchableOpacity>
    );
  }

  return (
    <Badge
      variant={badgeVariant}
      style={badgeStyle}
      textStyle={textStyle}
    >
      {badgeContent}
    </Badge>
  );
};

// Enhanced UserTypeBadge with additional information
interface UserTypeProfileBadgeProps extends Omit<UserTypeBadgeProps, 'showIcon' | 'showText'> {
  showDetail?: boolean;
  detailText?: string;
  showStatus?: boolean;
  status?: 'active' | 'verified' | 'pending';
}

export const UserTypeProfileBadge: React.FC<UserTypeProfileBadgeProps> = ({
  userType,
  size = 'md',
  showDetail = false,
  detailText,
  showStatus = false,
  status = 'active',
  onPress,
  style,
}) => {
  const config = getUserTypeConfig(userType);
  if (!config) return null;

  const getStatusIcon = () => {
    switch (status) {
      case 'verified':
        return <Award size={10} color="#10b981" />;
      case 'active':
        return <Zap size={10} color="#3b82f6" />;
      case 'pending':
        return <Clock size={10} color="#f59e0b" />;
      default:
        return null;
    }
  };

  return (
    <TouchableOpacity 
      onPress={onPress} 
      activeOpacity={onPress ? 0.7 : 1}
      style={[profileStyles.container, style]}
    >
      <View style={profileStyles.content}>
        <View style={profileStyles.leftSection}>
          <View style={[profileStyles.iconContainer, { backgroundColor: `${config.color}20` }]}>
            {userType === 'founder' && <Users size={16} color={config.color} />}
            {userType === 'investor' && <TrendingUp size={16} color={config.color} />}
            {userType === 'mentor' && <Award size={16} color={config.color} />}
            {userType === 'influencer' && <Star size={16} color={config.color} />}
          </View>
          <View style={profileStyles.textContainer}>
            <Text style={profileStyles.title}>{config.displayName}</Text>
            {showDetail && (
              <Text style={profileStyles.detail}>{detailText || config.description}</Text>
            )}
          </View>
        </View>
        
        {showStatus && (
          <View style={[profileStyles.status, profileStyles[status]]}>
            {getStatusIcon()}
            <Text style={profileStyles.statusText}>
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  badge: {
    borderWidth: 1.5,
  },
  badgeSm: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  badgeMd: {
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  badgeLg: {
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  iconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  solidText: {
    color: '#ffffff',
  },
});

const profileStyles = StyleSheet.create({
  container: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  leftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textContainer: {
    gap: 2,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  detail: {
    fontSize: 12,
    color: '#6b7280',
  },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  active: {
    backgroundColor: '#dbeafe',
  },
  verified: {
    backgroundColor: '#d1fae5',
  },
  pending: {
    backgroundColor: '#fef3c7',
  },
  statusText: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
});

// Add Clock icon import
