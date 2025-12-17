import React from 'react';
import {
  StyleSheet,
  TouchableOpacity,
  Text,
  Animated,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface NextButtonProps {
  percentage: number;
  onPress: () => void;
  isLast: boolean;
}

const NextButton: React.FC<NextButtonProps> = ({ percentage, onPress, isLast }) => {
  const scaleValue = React.useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleValue, {
      toValue: 0.9,
      useNativeDriver: true,
      speed: 50,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleValue, {
      toValue: 1,
      useNativeDriver: true,
      speed: 50,
    }).start();
  };

  return (
    <View style={styles.container}>
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
      >
        <Animated.View style={[styles.button, { transform: [{ scale: scaleValue }] }]}>
          <View style={styles.buttonInner}>
            {isLast ? (
              <Ionicons name="checkmark" size={24} color="#6C63FF" />
            ) : (
              <Ionicons name="arrow-forward" size={24} color="#6C63FF" />
            )}
          </View>
        </Animated.View>
      </TouchableOpacity>
      
      {isLast && (
        <Text style={styles.getStartedText}>
          Get Started
        </Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
  },
  button: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'rgba(108, 99, 255, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(108, 99, 255, 0.3)',
  },
  buttonInner: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
  getStartedText: {
    marginTop: 12,
    fontSize: 16,
    fontWeight: '600',
    color: '#6C63FF',
    letterSpacing: 0.5,
  },
});

export default NextButton;