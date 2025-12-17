import React, { useState, useRef } from 'react';
import {
  View,
  FlatList,
  StyleSheet,
  Animated,
  Dimensions,
  TouchableOpacity,
  Text,
  SafeAreaView,
} from 'react-native';
import { useRouter } from 'expo-router';
import OnboardingItem from '@/components/OnboardingItem';
import Paginator from '@/components/Paginator';
import NextButton from '@/components/NextButton';

const { width, height } = Dimensions.get('window');

const slides = [
  {
    id: '1',
    title: 'Welcome to Nebula Accelerator',
    description: 'Connect with startups, investors, mentors, and influencers in one powerful ecosystem.',
    image: '🚀',
    color: '#6C63FF',
  },
  {
    id: '2',
    title: 'Startup Founder',
    description: 'Showcase your startup, get funding, and connect with mentors to accelerate growth.',
    image: '💡',
    color: '#FF6584',
  },
  {
    id: '3',
    title: 'Investor Network',
    description: 'Discover promising startups, make investments, and track your portfolio.',
    image: '💰',
    color: '#36D1DC',
  },
  {
    id: '4',
    title: 'Mentor & Influencer',
    description: 'Share expertise, guide startups, and build your reputation in the ecosystem.',
    image: '🌟',
    color: '#FFB347',
  },
  {
    id: '5',
    title: 'Secure Connections',
    description: 'Message securely, make investment requests, and build meaningful relationships.',
    image: '🔐',
    color: '#7B68EE',
  },
];

export default function WelcomeScreen() {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollX = useRef(new Animated.Value(0)).current;
  const slidesRef = useRef<FlatList>(null);

  const viewableItemsChanged = useRef(({ viewableItems }: any) => {
    if (viewableItems[0]) {
      setCurrentIndex(viewableItems[0].index);
    }
  }).current;

  const viewConfig = useRef({ viewAreaCoveragePercentThreshold: 50 }).current;

  const scrollTo = () => {
    if (currentIndex < slides.length - 1) {
      slidesRef.current?.scrollToIndex({ index: currentIndex + 1 });
    } else {
      router.replace('/login');
    }
  };

  const skipToLogin = () => {
    router.replace('/login');
  };

  return (
    <SafeAreaView style={styles.container}>
      <TouchableOpacity style={styles.skipButton} onPress={skipToLogin}>
        <Text style={styles.skipText}>Skip</Text>
      </TouchableOpacity>

      <View style={styles.slidesContainer}>
        <FlatList
          data={slides}
          renderItem={({ item }) => <OnboardingItem item={item} />}
          horizontal
          showsHorizontalScrollIndicator={false}
          pagingEnabled
          bounces={false}
          keyExtractor={(item) => item.id}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { x: scrollX } } }],
            { useNativeDriver: false }
          )}
          scrollEventThrottle={32}
          onViewableItemsChanged={viewableItemsChanged}
          viewabilityConfig={viewConfig}
          ref={slidesRef}
        />
      </View>

      <View style={styles.footer}>
        <Paginator data={slides} scrollX={scrollX} />
        <NextButton
          percentage={(currentIndex + 1) / slides.length}
          onPress={scrollTo}
          isLast={currentIndex === slides.length - 1}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F0F23',
  },
  skipButton: {
    position: 'absolute',
    top: 50,
    right: 20,
    zIndex: 10,
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: 'rgba(108, 99, 255, 0.1)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(108, 99, 255, 0.3)',
  },
  skipText: {
    color: '#6C63FF',
    fontSize: 14,
    fontWeight: '600',
  },
  slidesContainer: {
    flex: 1,
  },
  footer: {
    height: height * 0.25,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 40,
  },
});