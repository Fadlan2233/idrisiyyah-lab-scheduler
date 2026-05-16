/**
 * screens/SelectGuruScreen.tsx — Revamp v2 (Islami & Elegan)
 */

import React, { useEffect, useState, useMemo } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, FlatList,
  SafeAreaView, StatusBar, TextInput, ActivityIndicator, Animated, Image,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Colors } from '../constants/colors';
import { getAllTeacherNames } from '../services/scheduleService';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';

type SelectGuruScreenProps = {
  navigation: NativeStackNavigationProp<any>;
};

/** Warna avatar bergilir berdasarkan index */
const AVATAR_COLORS = [
  Colors.primary, Colors.secondary, Colors.labTI,
  Colors.primaryLight, '#7B5EA7', '#C0392B',
];

const SelectGuruScreen: React.FC<SelectGuruScreenProps> = ({ navigation }) => {
  const [teachers, setTeachers] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const fadeAnim = useMemo(() => new Animated.Value(0), []);

  useEffect(() => {
    const names = getAllTeacherNames();
    setTeachers(names);
    setLoading(false);
    Animated.timing(fadeAnim, { toValue: 1, duration: 500, useNativeDriver: true }).start();
  }, []);

  const filteredTeachers = useMemo(() => {
    if (!searchQuery.trim()) return teachers;
    return teachers.filter(n => n.toLowerCase().includes(searchQuery.toLowerCase()));
  }, [teachers, searchQuery]);

  const handleSelectTeacher = async (teacherName: string) => {
    try {
      await AsyncStorage.setItem('@teacher_name', teacherName);
      navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] });
    } catch (error) {
      console.error('Gagal menyimpan nama guru:', error);
    }
  };

  const renderTeacherItem = ({ item, index }: { item: string; index: number }) => {
    const firstName = item.split(',')[0].trim().split(' ')[0];
    const initial = firstName.charAt(0).toUpperCase();
    const avatarColor = AVATAR_COLORS[index % AVATAR_COLORS.length];

    return (
      <TouchableOpacity
        style={styles.teacherItem}
        onPress={() => handleSelectTeacher(item)}
        activeOpacity={0.7}
      >
        <View style={[styles.avatar, { backgroundColor: avatarColor }]}>
          <Text style={styles.avatarText}>{initial}</Text>
        </View>
        <View style={styles.nameContainer}>
          <Text style={styles.teacherName} numberOfLines={1}>{item}</Text>
          <Text style={styles.teacherSubtext}>Ustadz Pengampu Lab</Text>
        </View>
        <View style={styles.arrowBox}>
          <Ionicons name="chevron-forward" size={16} color={Colors.primary} />
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.secondary} />
        <Text style={styles.loadingText}>Memuat daftar guru...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primaryDark} />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.ornamentTL} />
        <View style={styles.ornamentBR} />
        <View style={styles.ornamentCenter} />
        <Text style={styles.basmallah}>بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ</Text>
        <Image
          source={require('../../assets/images/logo.png')}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text style={styles.appName}>Idrisiyyah Lab Scheduler</Text>
        <Text style={styles.headerSubtitle}>Pilih Nama Ustadz untuk Melanjutkan</Text>

        {/* Chip jumlah guru */}
        <View style={styles.countChip}>
          <Ionicons name="people-outline" size={13} color={Colors.secondary} />
          <Text style={styles.countChipText}>{teachers.length} Ustadz Terdaftar</Text>
        </View>
      </View>

      {/* Search Bar — melayang di atas list */}
      <View style={styles.searchWrapper}>
        <View style={styles.searchContainer}>
          <Ionicons name="search" size={17} color={Colors.textSecondary} style={{ marginRight: 8 }} />
          <TextInput
            style={styles.searchInput}
            placeholder="Cari nama ustadz..."
            placeholderTextColor={Colors.textMuted}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Ionicons name="close-circle" size={18} color={Colors.textMuted} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Counter hasil filter */}
      {searchQuery.length > 0 && (
        <Text style={styles.resultCount}>
          {filteredTeachers.length} hasil untuk "{searchQuery}"
        </Text>
      )}

      {/* Daftar Guru */}
      <Animated.View style={{ flex: 1, opacity: fadeAnim }}>
        <FlatList
          data={filteredTeachers}
          renderItem={renderTeacherItem}
          keyExtractor={(item, index) => `teacher-${index}`}
          contentContainerStyle={styles.listContainer}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="search-outline" size={48} color={Colors.textMuted} />
              <Text style={styles.emptyText}>Tidak ada ustadz ditemukan</Text>
              <Text style={styles.emptySubtext}>Coba kata kunci lain</Text>
            </View>
          }
        />
      </Animated.View>

      {/* Footer */}
      <View style={styles.footer}>
        <View style={styles.footerLine} />
        <Text style={styles.footerText}>Pondok Pesantren Idrisiyyah Putra</Text>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: Colors.background },
  loadingText: { marginTop: 12, fontSize: 15, color: Colors.textSecondary, fontFamily: 'PlusJakartaSans_400Regular' },

  header: {
    backgroundColor: Colors.primary,
    paddingTop: 16, paddingBottom: 36, paddingHorizontal: 24,
    alignItems: 'center',
    borderBottomLeftRadius: 36, borderBottomRightRadius: 36,
    overflow: 'hidden',
    elevation: 10, shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.35, shadowRadius: 10,
  },
  ornamentTL: { position: 'absolute', top: -40, left: -40, width: 110, height: 110, borderRadius: 55, borderWidth: 22, borderColor: 'rgba(201,168,76,0.15)' },
  ornamentBR: { position: 'absolute', bottom: -50, right: -25, width: 140, height: 140, borderRadius: 70, borderWidth: 28, borderColor: 'rgba(201,168,76,0.12)' },
  ornamentCenter: { position: 'absolute', top: 20, right: 40, width: 60, height: 60, borderRadius: 30, borderWidth: 12, borderColor: 'rgba(255,255,255,0.06)' },
  basmallah: { fontSize: 18, color: Colors.secondary, fontFamily: 'Amiri_700Bold', marginBottom: 10, textAlign: 'center' },
  logo: { width: 80, height: 80, borderRadius: 40, marginBottom: 10, borderWidth: 2, borderColor: Colors.secondary },
  appName: { fontSize: 22, color: Colors.textOnPrimary, fontFamily: 'PlusJakartaSans_600SemiBold', textAlign: 'center' },
  headerSubtitle: { fontSize: 13, color: 'rgba(255,255,255,0.65)', fontFamily: 'PlusJakartaSans_400Regular', marginTop: 6, textAlign: 'center' },
  countChip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    marginTop: 14, backgroundColor: 'rgba(255,255,255,0.12)',
    paddingHorizontal: 14, paddingVertical: 6, borderRadius: 20,
    borderWidth: 1, borderColor: 'rgba(201,168,76,0.3)',
  },
  countChipText: { fontSize: 12, color: Colors.secondaryLight, fontFamily: 'PlusJakartaSans_600SemiBold' },

  searchWrapper: { paddingHorizontal: 20, marginTop: -20, marginBottom: 8, zIndex: 10 },
  searchContainer: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.card, borderRadius: 16,
    paddingHorizontal: 16, height: 50,
    elevation: 5, shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.1, shadowRadius: 6,
    borderWidth: 1, borderColor: Colors.borderLight,
  },
  searchInput: { flex: 1, fontSize: 15, color: Colors.text, fontFamily: 'PlusJakartaSans_400Regular' },
  resultCount: { fontSize: 12, color: Colors.textMuted, fontFamily: 'PlusJakartaSans_400Regular', paddingHorizontal: 24, marginBottom: 4 },

  listContainer: { paddingHorizontal: 16, paddingTop: 6, paddingBottom: 16 },
  teacherItem: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.card, marginVertical: 5,
    paddingVertical: 14, paddingHorizontal: 16,
    borderRadius: 16, elevation: 2,
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 3,
    borderWidth: 1, borderColor: Colors.borderLight,
  },
  avatar: { width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center', marginRight: 14 },
  avatarText: { color: Colors.textOnPrimary, fontSize: 20, fontFamily: 'PlusJakartaSans_600SemiBold' },
  nameContainer: { flex: 1 },
  teacherName: { fontSize: 14, color: Colors.text, fontFamily: 'PlusJakartaSans_600SemiBold' },
  teacherSubtext: { fontSize: 12, color: Colors.textMuted, fontFamily: 'PlusJakartaSans_400Regular', marginTop: 2 },
  arrowBox: { width: 30, height: 30, borderRadius: 15, backgroundColor: Colors.primaryPale, justifyContent: 'center', alignItems: 'center' },

  emptyContainer: { alignItems: 'center', paddingVertical: 48 },
  emptyText: { fontSize: 15, color: Colors.textSecondary, fontFamily: 'PlusJakartaSans_600SemiBold', marginTop: 12 },
  emptySubtext: { fontSize: 13, color: Colors.textMuted, fontFamily: 'PlusJakartaSans_400Regular', marginTop: 4 },

  footer: { paddingVertical: 14, alignItems: 'center' },
  footerLine: { width: 40, height: 3, backgroundColor: Colors.border, borderRadius: 2, marginBottom: 8 },
  footerText: { fontSize: 11, color: Colors.textMuted, fontFamily: 'PlusJakartaSans_400Regular' },
});

export default SelectGuruScreen;