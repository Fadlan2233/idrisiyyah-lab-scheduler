/**
 * App.tsx
 * Entry point aplikasi Idrisiyyah Lab Scheduler.
 * Memuat font, mengecek apakah guru sudah dipilih,
 * dan mengarahkan ke layar yang sesuai.
 */

import React, { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, StyleSheet, StatusBar } from 'react-native';
import { NavigationContainer, DefaultTheme } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';

import { useCachedResources } from './src/hooks/useCachedResources';
import { Colors } from './src/constants/colors';
import { configureNotifications } from './src/services/notificationService';

// Layar
import SelectGuruScreen from './src/screens/SelectGuruScreen';
import TabNavigator from './src/navigation/TabNavigator';

// Tipe stack navigator
export type RootStackParamList = {
  SelectGuru: undefined;
  MainTabs: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

/**
 * Tema navigasi kustom dengan warna Islami.
 */
const AppNavigationTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: Colors.background,
    card: Colors.card,
    primary: Colors.primary,
    text: Colors.text,
  },
};

/**
 * Konfigurasi handler notifikasi foreground.
 */
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

/**
 * Komponen utama App.
 */
const App: React.FC = () => {
  const isLoading = useCachedResources();
  const [initialRoute, setInitialRoute] = useState<string | null>(null);

  // Cek apakah guru sudah dipilih sebelumnya
  useEffect(() => {
    const checkTeacher = async () => {
      // Konfigurasi notifikasi (di sini karena fungsi ini sudah async)
      try {
        await configureNotifications();
      } catch (e) {
        console.warn('configureNotifications error:', e);
      }

      try {
        const teacherName = await AsyncStorage.getItem('@teacher_name');
        if (teacherName && teacherName.trim()) {
          setInitialRoute('MainTabs');
        } else {
          setInitialRoute('SelectGuru');
        }
      } catch {
        setInitialRoute('SelectGuru');
      }
    };

    checkTeacher();
  }, []);

  // Tampilkan loading screen saat font dan resource belum siap
  if (isLoading || initialRoute === null) {
    return (
      <View style={styles.splashContainer}>
        <StatusBar barStyle="light-content" backgroundColor={Colors.primary} />
        <Text style={styles.splashArabic}>بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ</Text>
        <Text style={styles.splashTitle}>Idrisiyyah Lab Scheduler</Text>
        <ActivityIndicator
          size="large"
          color={Colors.secondary}
          style={styles.splashLoader}
        />
      </View>
    );
  }

  return (
    <NavigationContainer theme={AppNavigationTheme}>
      <Stack.Navigator
        initialRouteName={initialRoute as any}
        screenOptions={{
          headerShown: false,
          animation: 'fade',
        }}
      >
        <Stack.Screen name="SelectGuru" component={SelectGuruScreen} />
        <Stack.Screen name="MainTabs" component={TabNavigator} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  splashContainer: {
    flex: 1,
    backgroundColor: Colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  splashArabic: {
    fontSize: 28,
    color: Colors.secondary,
    fontFamily: 'Amiri_700Bold',
    textAlign: 'center',
    marginBottom: 16,
  },
  splashTitle: {
    fontSize: 22,
    color: Colors.textOnPrimary,
    fontFamily: 'PlusJakartaSans_600SemiBold',
    textAlign: 'center',
  },
  splashLoader: {
    marginTop: 30,
  },
});

export default App;