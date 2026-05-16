/**
 * hooks/useCachedResources.ts
 * Hook untuk memuat font dan resource lainnya sebelum aplikasi ditampilkan.
 */

import { useState, useEffect } from 'react';
import {
  useFonts,
  PlusJakartaSans_400Regular,
  PlusJakartaSans_600SemiBold,
} from '@expo-google-fonts/plus-jakarta-sans';
import {
  Amiri_400Regular,
  Amiri_700Bold,
} from '@expo-google-fonts/amiri';
import * as Font from 'expo-font';

/**
 * Hook untuk memuat semua resource yang dibutuhkan.
 * Mengembalikan boolean isLoading.
 */
export const useCachedResources = (): boolean => {
  const [isLoading, setIsLoading] = useState(true);

  const [fontsLoaded] = useFonts({
    PlusJakartaSans_400Regular,
    PlusJakartaSans_600SemiBold,
    Amiri_400Regular,
    Amiri_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded) {
      setIsLoading(false);
    }
  }, [fontsLoaded]);

  return isLoading;
};