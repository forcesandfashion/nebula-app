// components/ui/SectionHeader.tsx
import React from 'react';
import { View, Text, StyleSheet, ViewStyle, TextStyle, TouchableOpacity } from 'react-native';
import { ChevronRight, User, Mail, Phone, MapPin, Calendar, Globe, Building, FileText, Award, Users, TrendingUp, Briefcase, Banknote, PlayCircle, Image, Video } from 'lucide-react-native';

export type IconType = 
  | 'user' | 'mail' | 'phone' | 'map-pin' | 'calendar' | 'globe' 
  | 'building' | 'file-text' | 'award' | 'users' | 'trending-up' 
  | 'briefcase' | 'banknote' | 'play-circle' | 'image' | 'video'
  | string;

interface SectionHeaderProps {
  title: string;
  icon?: IconType;
  subtitle?: string;
  showAccentLine?: boolean;
  accentColor?: string;
  onPress?: () => void;
  showChevron?: boolean;
  chevronSize?: number;
  style?: ViewStyle;
  titleStyle?: TextStyle;
  subtitleStyle?: TextStyle;
  rightElement?: React.ReactNode;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  title,
  icon,
  subtitle,
  showAccentLine = true,
  accentColor = '#3b82f6', // Blue-600
  onPress,
  showChevron = false,
  chevronSize = 20,
  style,
  titleStyle,
  subtitleStyle,
  rightElement,
}) => {
  const renderIcon = () => {
    if (!icon) return null;

    const iconProps = {
      size: 20,
      color: '#6b7280', // Gray-500
    };

    switch (icon) {
      case 'user':
        return <User {...iconProps} />;
      case 'mail':
        return <Mail {...iconProps} />;
      case 'phone':
        return <Phone {...iconProps} />;
      case 'map-pin':
        return <MapPin {...iconProps} />;
      case 'calendar':
        return <Calendar {...iconProps} />;
      case 'globe':
        return <Globe {...iconProps} />;
      case 'building':
        return <Building {...iconProps} />;
      case 'file-text':
        return <FileText {...iconProps} />;
      case 'award':
        return <Award {...iconProps} />;
      case 'users':
        return <Users {...iconProps} />;
      case 'trending-up':
        return <TrendingUp {...iconProps} />;
      case 'briefcase':
        return <Briefcase {...iconProps} />;
      case 'banknote':
        return <Banknote {...iconProps} />;
      case 'play-circle':
        return <PlayCircle {...iconProps} />;
      case 'image':
        return <Image {...iconProps} />;
      case 'video':
        return <Video {...iconProps} />;
      default:
        // Custom icon component
        if (typeof icon === 'string') {
          return null;
        }
        // If icon is a React component
        const IconComponent = icon as React.ComponentType<any>;
        return <IconComponent {...iconProps} />;
    }
  };

  const Container = onPress ? TouchableOpacity : View;

  return (
    <Container
      style={[styles.container, style]}
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
    >
      <View style={styles.headerContent}>
        <View style={styles.leftSection}>
          {showAccentLine && (
            <View 
              style={[
                styles.accentLine, 
                { backgroundColor: accentColor }
              ]} 
            />
          )}
          
          <View style={styles.titleContainer}>
            {icon && (
              <View style={styles.iconContainer}>
                {renderIcon()}
              </View>
            )}
            
            <View style={styles.textContainer}>
              <Text style={[styles.title, titleStyle]}>
                {title}
              </Text>
              
              {subtitle && (
                <Text style={[styles.subtitle, subtitleStyle]}>
                  {subtitle}
                </Text>
              )}
            </View>
          </View>
        </View>

        <View style={styles.rightSection}>
          {rightElement}
          
          {showChevron && onPress && (
            <ChevronRight 
              size={chevronSize} 
              color="#9ca3af" // Gray-400
            />
          )}
        </View>
      </View>
    </Container>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  leftSection: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  accentLine: {
    width: 4,
    height: 24,
    borderRadius: 2,
    marginRight: 12,
  },
  titleContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  iconContainer: {
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827', // Gray-900
    lineHeight: 24,
  },
  subtitle: {
    fontSize: 14,
    color: '#6b7280', // Gray-500
    marginTop: 2,
    lineHeight: 20,
  },
  rightSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});

// Optional: Section component with header and content
interface SectionProps {
  title: string;
  icon?: IconType;
  subtitle?: string;
  accentColor?: string;
  children: React.ReactNode;
  containerStyle?: ViewStyle;
  contentStyle?: ViewStyle;
  showHeader?: boolean;
  showDivider?: boolean;
  dividerColor?: string;
}

export const Section: React.FC<SectionProps> = ({
  title,
  icon,
  subtitle,
  accentColor,
  children,
  containerStyle,
  contentStyle,
  showHeader = true,
  showDivider = false,
  dividerColor = '#e5e7eb', // Gray-200
}) => {
  return (
    <View style={[sectionStyles.container, containerStyle]}>
      {showHeader && (
        <SectionHeader
          title={title}
          icon={icon}
          subtitle={subtitle}
          accentColor={accentColor}
          style={sectionStyles.header}
        />
      )}
      
      {showDivider && (
        <View 
          style={[
            sectionStyles.divider, 
            { backgroundColor: dividerColor }
          ]} 
        />
      )}
      
      <View style={[sectionStyles.content, contentStyle]}>
        {children}
      </View>
    </View>
  );
};

const sectionStyles = StyleSheet.create({
  container: {
    marginBottom: 24,
  },
  header: {
    marginBottom: 12,
  },
  divider: {
    height: 1,
    marginBottom: 16,
  },
  content: {
    gap: 12,
  },
});