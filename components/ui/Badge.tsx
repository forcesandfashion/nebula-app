// components/ui/Badge.tsx
import React from 'react';
import { View, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';

export type BadgeVariant = 'default' | 'secondary' | 'outline' | 'destructive' | 'success' | 'warning';

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  style?: ViewStyle;
  textStyle?: TextStyle;
  icon?: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  style,
  textStyle,
  icon,
}) => {
  const getVariantStyles = () => {
    switch (variant) {
      case 'secondary':
        return {
          container: styles.secondaryContainer,
          text: styles.secondaryText,
        };
      case 'outline':
        return {
          container: styles.outlineContainer,
          text: styles.outlineText,
        };
      case 'destructive':
        return {
          container: styles.destructiveContainer,
          text: styles.destructiveText,
        };
      case 'success':
        return {
          container: styles.successContainer,
          text: styles.successText,
        };
      case 'warning':
        return {
          container: styles.warningContainer,
          text: styles.warningText,
        };
      default:
        return {
          container: styles.defaultContainer,
          text: styles.defaultText,
        };
    }
  };

  const variantStyles = getVariantStyles();

  return (
    <View style={[styles.baseContainer, variantStyles.container, style]}>
      {icon && <View style={styles.iconContainer}>{icon}</View>}
      <Text style={[styles.baseText, variantStyles.text, textStyle]}>
        {children}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  baseContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: 'flex-start',
    gap: 6,
  },
  baseText: {
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 16,
  },
  // Default variant
  defaultContainer: {
    backgroundColor: '#3b82f6', // Blue-600
    borderWidth: 1,
    borderColor: '#3b82f6',
  },
  defaultText: {
    color: '#ffffff',
  },
  // Secondary variant
  secondaryContainer: {
    backgroundColor: '#f3f4f6', // Gray-100
    borderWidth: 1,
    borderColor: '#f3f4f6',
  },
  secondaryText: {
    color: '#374151', // Gray-700
  },
  // Outline variant
  outlineContainer: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#d1d5db', // Gray-300
  },
  outlineText: {
    color: '#374151', // Gray-700
  },
  // Destructive variant
  destructiveContainer: {
    backgroundColor: '#fee2e2', // Red-100
    borderWidth: 1,
    borderColor: '#fee2e2',
  },
  destructiveText: {
    color: '#dc2626', // Red-600
  },
  // Success variant
  successContainer: {
    backgroundColor: '#d1fae5', // Green-100
    borderWidth: 1,
    borderColor: '#d1fae5',
  },
  successText: {
    color: '#059669', // Green-600
  },
  // Warning variant
  warningContainer: {
    backgroundColor: '#fef3c7', // Yellow-100
    borderWidth: 1,
    borderColor: '#fef3c7',
  },
  warningText: {
    color: '#d97706', // Yellow-600
  },
  iconContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeGroupContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
  },
});

// Optional: BadgeGroup component for grouping multiple badges
interface BadgeGroupProps {
  children: React.ReactNode;
  gap?: number;
  style?: ViewStyle;
}

export const BadgeGroup: React.FC<BadgeGroupProps> = ({ 
  children, 
  gap = 8, 
  style 
}) => {
  return (
    <View style={[styles.badgeGroupContainer, { gap }, style]}>
      {children}
    </View>
  );
};