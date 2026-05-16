/**
 * components/LogoRefreshControl.tsx
 * Pull-to-refresh custom dengan logo Idrisiyyah berputar.
 * Digunakan sebagai pengganti RefreshControl bawaan.
 */

import React, { useEffect, useRef } from 'react';
import { View, Image, Animated, StyleSheet, RefreshControl } from 'react-native';
import { Colors } from '../constants/colors';

interface LogoRefreshControlProps {
  refreshing: boolean;
  onRefresh: () => void;
}

/**
 * Overlay logo berputar — ditampilkan di atas ScrollView saat refresh.
 * Gunakan ini di dalam View yang me-wrap ScrollView.
 */
export const SpinningLogo: React.FC<{ visible: boolean }> = ({ visible }) => {
  const spin = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(0)).current;
  const scale = useRef(new Animated.Value(0.8)).current;

  useEffect(() => {
    if (visible) {
      // Fade in + scale up
      Animated.parallel([
        Animated.timing(fade, { toValue: 1, duration: 200, useNativeDriver: true }),
        Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 20 }),
      ]).start();

      // Rotasi terus selama loading
      Animated.loop(
        Animated.timing(spin, { toValue: 1, duration: 1000, useNativeDriver: true })
      ).start();
    } else {
      Animated.timing(fade, { toValue: 0, duration: 200, useNativeDriver: true }).start();
      spin.stopAnimation();
      spin.setValue(0);
      scale.setValue(0.8);
    }
  }, [visible]);

  const rotate = spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });

  if (!visible) return null;

  return (
    <Animated.View style={[styles.overlay, { opacity: fade }]}>
      <Animated.View style={[styles.logoWrap, { transform: [{ rotate }, { scale }] }]}>
        <Image
          source={require('../../assets/images/logo.png')}
          style={styles.logo}
          resizeMode="contain"
        />
      </Animated.View>
    </Animated.View>
  );
};

/**
 * Drop-in replacement untuk RefreshControl bawaan.
 * Pakai di prop `refreshControl` pada ScrollView.
 */
export const LogoRefreshControl: React.FC<LogoRefreshControlProps> = ({
  refreshing,
  onRefresh,
}) => {
  return (
    <RefreshControl
      refreshing={refreshing}
      onRefresh={onRefresh}
      colors={[Colors.primary, Colors.secondary]}
      tintColor={Colors.primary}
      progressBackgroundColor={Colors.card}
    />
  );
};

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0, left: 0, right: 0,
    zIndex: 99,
    alignItems: 'center',
    paddingTop: 16,
    pointerEvents: 'none' as any,
  },
  logoWrap: {
    width: 56, height: 56,
    borderRadius: 28,
    backgroundColor: Colors.card,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    borderWidth: 2,
    borderColor: Colors.secondary,
  },
  logo: { width: 44, height: 44, borderRadius: 22 },
});
