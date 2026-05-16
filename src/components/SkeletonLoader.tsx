/**
 * components/SkeletonLoader.tsx
 * Animasi shimmer untuk loading state yang elegan.
 */

import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, ViewStyle } from 'react-native';
import { Colors } from '../constants/colors';

interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

/** Satu blok skeleton dengan efek shimmer */
export const SkeletonBlock: React.FC<SkeletonProps> = ({
  width = '100%',
  height = 16,
  borderRadius = 8,
  style,
}) => {
  const shimmer = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(shimmer, { toValue: 1, duration: 900, useNativeDriver: true }),
        Animated.timing(shimmer, { toValue: 0, duration: 900, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  const opacity = shimmer.interpolate({ inputRange: [0, 1], outputRange: [0.3, 0.7] });

  return (
    <Animated.View
      style={[
        { width: width as any, height, borderRadius, backgroundColor: Colors.border, opacity },
        style,
      ]}
    />
  );
};

/** Skeleton untuk satu SessionCard */
export const SessionCardSkeleton: React.FC = () => (
  <View style={styles.card}>
    <View style={styles.cardHeader}>
      <SkeletonBlock width={60} height={24} borderRadius={8} />
      <SkeletonBlock width={80} height={14} borderRadius={6} style={{ marginLeft: 10 }} />
    </View>
    <SkeletonBlock width="70%" height={20} borderRadius={8} style={{ marginTop: 12 }} />
    <View style={styles.cardFooter}>
      <SkeletonBlock width={130} height={14} borderRadius={6} />
      <SkeletonBlock width={90} height={14} borderRadius={6} />
    </View>
  </View>
);

/** Skeleton untuk QuoteCard */
export const QuoteCardSkeleton: React.FC = () => (
  <View style={styles.quoteCard}>
    <View style={styles.quoteAccent} />
    <View style={{ flex: 1, padding: 16 }}>
      <SkeletonBlock width={140} height={13} borderRadius={6} />
      <SkeletonBlock width="100%" height={14} borderRadius={6} style={{ marginTop: 10 }} />
      <SkeletonBlock width="85%" height={14} borderRadius={6} style={{ marginTop: 6 }} />
      <SkeletonBlock width="60%" height={14} borderRadius={6} style={{ marginTop: 6 }} />
    </View>
  </View>
);

/** Skeleton untuk HomeScreen lengkap */
export const HomeScreenSkeleton: React.FC = () => (
  <View style={styles.container}>
    <QuoteCardSkeleton />
    <View style={styles.sectionHeader}>
      <SkeletonBlock width={180} height={18} borderRadius={8} />
      <SkeletonBlock width={50} height={24} borderRadius={12} />
    </View>
    <SessionCardSkeleton />
    <SessionCardSkeleton />
    <SessionCardSkeleton />
  </View>
);

const styles = StyleSheet.create({
  container: { paddingTop: 16 },
  card: {
    backgroundColor: Colors.card, borderRadius: 14,
    padding: 16, marginHorizontal: 16, marginVertical: 5,
    borderLeftWidth: 4, borderLeftColor: Colors.borderLight,
    elevation: 1, borderWidth: 1, borderColor: Colors.borderLight,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center' },
  cardFooter: { flexDirection: 'row', gap: 20, marginTop: 10 },
  quoteCard: {
    marginHorizontal: 16, marginBottom: 20,
    backgroundColor: Colors.cardWarm, borderRadius: 16,
    flexDirection: 'row', overflow: 'hidden',
    borderWidth: 1, borderColor: Colors.borderLight,
    minHeight: 90,
  },
  quoteAccent: { width: 5, backgroundColor: Colors.borderLight },
  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginHorizontal: 20, marginBottom: 10,
  },
});

