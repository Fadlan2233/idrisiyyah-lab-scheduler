/**
 * screens/HomeScreen.tsx — Revamp v2.1
 * + Skeleton loading saat pertama dibuka
 * + Pull-to-refresh dengan logo Idrisiyyah berputar
 * + Status sesi realtime (Akan Datang / Sedang Berlangsung / Selesai)
 */

import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ScrollView,
  Animated,
  TouchableOpacity,
  Image,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/colors';
import { getRandomQuote } from '../constants/quotes';
import { formatDateIndonesian } from '../utils/dateUtils';
import { getHijriToday } from '../utils/hijriUtils';
import { getTodaySessions } from '../services/scheduleService';
import { scheduleSessionReminders } from '../services/notificationService';
import { updateWidget } from '../services/widgetService';
import SessionCard from '../components/SessionCard';
import { HomeScreenSkeleton } from '../components/SkeletonLoader';
import { LogoRefreshControl, SpinningLogo } from '../components/LogoRefreshControl';
import { Session } from '../types';

/** Status sesi berdasarkan waktu sekarang */
const getSessionStatus = (session: Session): 'upcoming' | 'active' | 'done' => {
  const now = new Date();
  const [startH, startM] = session.waktu_mulai.split(':').map(Number);
  const [endH, endM] = session.waktu_selesai.split(':').map(Number);
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const startMin = startH * 60 + startM;
  const endMin = endH * 60 + endM;
  if (nowMin < startMin) return 'upcoming';
  if (nowMin >= startMin && nowMin < endMin) return 'active';
  return 'done';
};

/** Progress hari kerja 07:30–14:30 */
const getDayProgress = (): number => {
  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const start = 7 * 60 + 30;
  const end = 14 * 60 + 30;
  if (nowMin <= start) return 0;
  if (nowMin >= end) return 1;
  return (nowMin - start) / (end - start);
};

const HomeScreen: React.FC = () => {
  const [teacherName, setTeacherName] = useState<string>('');
  const [todaySessions, setTodaySessions] = useState<Session[]>([]);
  const [quote, setQuote] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  // Update jam setiap menit
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  // Animasi masuk
  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 600, useNativeDriver: true }),
      Animated.timing(slideAnim, { toValue: 0, duration: 500, useNativeDriver: true }),
    ]).start();
  }, []);

  useFocusEffect(
    useCallback(() => {
      const loadData = async () => {
        const name = await AsyncStorage.getItem('@teacher_name');
        if (!name) {
          setIsLoading(false);
          return;
        }
        setTeacherName(name);
        const sessions = getTodaySessions(name);
        setTodaySessions(sessions);
        setQuote(getRandomQuote());
        setIsLoading(false);
        await scheduleSessionReminders(sessions);
        await updateWidget(name);
      };
      loadData();
    }, [])
  );

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    const name = await AsyncStorage.getItem('@teacher_name');
    if (name) {
      const sessions = getTodaySessions(name);
      setTodaySessions(sessions);
      setQuote(getRandomQuote());
      setCurrentTime(new Date());
      await scheduleSessionReminders(sessions);
      await updateWidget(name);
    }
    setRefreshing(false);
  }, []);

  const firstName = teacherName ? teacherName.split(',')[0].trim().split(' ')[0] : '';
  const today = new Date();
  const masehiDate = formatDateIndonesian(today);
  const hijriDate = getHijriToday();
  const dayProgress = getDayProgress();

  const activeSession = todaySessions.find(s => getSessionStatus(s) === 'active');
  const upcomingCount = todaySessions.filter(s => getSessionStatus(s) === 'upcoming').length;
  const doneCount = todaySessions.filter(s => getSessionStatus(s) === 'done').length;
  const timeStr = currentTime.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primaryDark} />

      {/* ── Header ── */}
      <View style={styles.header}>
        <View style={styles.ornamentTL} />
        <View style={styles.ornamentBR} />

        <Text style={styles.basmallah}>بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ</Text>

        <View style={styles.headerMiddle}>
          <View style={styles.headerLeft}>
            <Text style={styles.greeting}>Assalamu'alaikum</Text>
            <Text style={styles.greetingName}>Ustadz {firstName} 👋</Text>
          </View>
          <Image
            source={require('../../assets/images/logo.png')}
            style={styles.logoSmall}
            resizeMode="contain"
          />
          <View style={styles.clockBox}>
            <Text style={styles.clockTime}>{timeStr}</Text>
            <Text style={styles.clockLabel}>WIB</Text>
          </View>
        </View>

        <View style={styles.dateRow}>
          <Ionicons name="calendar-outline" size={13} color={Colors.secondaryLight} />
          <Text style={styles.dateMasehi}> {masehiDate}</Text>
          <Text style={styles.dateSep}>  ·  </Text>
          <Text style={styles.dateHijri}>{hijriDate}</Text>
        </View>

        <View style={styles.progressWrap}>
          <View style={styles.progressBg}>
            <View style={[styles.progressFill, { width: `${Math.round(dayProgress * 100)}%` as any }]} />
          </View>
          <Text style={styles.progressLabel}>{Math.round(dayProgress * 100)}% hari kerja</Text>
        </View>
      </View>

      {/* ── Content ── */}
      <View style={{ flex: 1, position: 'relative' }}>
        <SpinningLogo visible={refreshing} />

        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <LogoRefreshControl refreshing={refreshing} onRefresh={handleRefresh} />
          }
        >
          {/* Skeleton saat loading pertama */}
          {isLoading ? (
            <HomeScreenSkeleton />
          ) : (
            <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>

              {/* ── Ringkasan Status ── */}
              {todaySessions.length > 0 && (
                <View style={styles.summaryRow}>
                  <View style={[styles.summaryChip, { backgroundColor: Colors.successPale }]}>
                    <Ionicons name="checkmark-circle" size={16} color={Colors.success} />
                    <Text style={[styles.summaryChipText, { color: Colors.success }]}>{doneCount} Selesai</Text>
                  </View>
                  {activeSession && (
                    <View style={[styles.summaryChip, { backgroundColor: '#FFF8E1' }]}>
                      <View style={styles.activeDot} />
                      <Text style={[styles.summaryChipText, { color: Colors.warning }]}>Sedang Berlangsung</Text>
                    </View>
                  )}
                  <View style={[styles.summaryChip, { backgroundColor: Colors.primaryPale }]}>
                    <Ionicons name="time-outline" size={16} color={Colors.primary} />
                    <Text style={[styles.summaryChipText, { color: Colors.primary }]}>{upcomingCount} Akan Datang</Text>
                  </View>
                </View>
              )}

              {/* ── Sesi Aktif Sekarang ── */}
              {activeSession && (
                <View style={styles.activeSessionCard}>
                  <View style={styles.activeSessionHeader}>
                    <View style={styles.activePulse} />
                    <Text style={styles.activeSessionTitle}>Sesi Berlangsung Sekarang</Text>
                  </View>
                  <Text style={styles.activeSubject}>{activeSession.mata_pelajaran}</Text>
                  <View style={styles.activeRow}>
                    <View style={[styles.labBadgeSmall, { backgroundColor: Colors.secondaryPale }]}>
                      <Text style={[styles.labBadgeSmallText, { color: Colors.secondary }]}>{activeSession.lab}</Text>
                    </View>
                    <Text style={styles.activeDetail}>{activeSession.kelas}</Text>
                    <Text style={styles.activeDetail}>  {activeSession.waktu_mulai}–{activeSession.waktu_selesai}</Text>
                  </View>
                </View>
              )}

              {/* ── Kutipan Hadits ── */}
              <View style={styles.quoteCard}>
                <View style={styles.quoteAccent} />
                <View style={styles.quoteInner}>
                  <Text style={styles.quoteLabel}>📖  Hadits / Hikmah Hari Ini</Text>
                  <Text style={styles.quoteText}>{quote}</Text>
                </View>
              </View>

              {/* ── Jadwal Hari Ini ── */}
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>📋  Jadwal Lab Hari Ini</Text>
                <View style={styles.countBadge}>
                  <Text style={styles.countBadgeText}>{todaySessions.length} sesi</Text>
                </View>
              </View>

              {todaySessions.length === 0 ? (
                <View style={styles.emptyCard}>
                  <Text style={styles.emptyIcon}>🕌</Text>
                  <Text style={styles.emptyTitle}>Tidak Ada Jadwal</Text>
                  <Text style={styles.emptyDesc}>Semoga hari ini tetap penuh keberkahan.</Text>
                </View>
              ) : (
                todaySessions.map((session, index) => (
                  <SessionCard
                    key={`session-${index}`}
                    session={session}
                    status={getSessionStatus(session)}
                  />
                ))
              )}

              <View style={{ height: 90 }} />
            </Animated.View>
          )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },

  // Header
  header: {
    backgroundColor: Colors.primary,
    paddingTop: 12, paddingBottom: 20, paddingHorizontal: 20,
    borderBottomLeftRadius: 32, borderBottomRightRadius: 32,
    overflow: 'hidden', elevation: 8,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8,
  },
  ornamentTL: {
    position: 'absolute', top: -30, left: -30,
    width: 90, height: 90, borderRadius: 45,
    borderWidth: 20, borderColor: Colors.ornament,
  },
  ornamentBR: {
    position: 'absolute', bottom: -40, right: -20,
    width: 120, height: 120, borderRadius: 60,
    borderWidth: 25, borderColor: Colors.ornament,
  },
  basmallah: {
    fontSize: 17, color: Colors.secondary,
    fontFamily: 'Amiri_700Bold', textAlign: 'center', marginBottom: 12,
  },
  headerMiddle: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
  },
  headerLeft: { flex: 1 },
  greeting: { fontSize: 13, color: 'rgba(255,255,255,0.75)', fontFamily: 'PlusJakartaSans_400Regular' },
  greetingName: { fontSize: 20, color: Colors.textOnPrimary, fontFamily: 'PlusJakartaSans_600SemiBold', marginTop: 2 },
  logoSmall: {
    width: 44, height: 44, borderRadius: 22,
    borderWidth: 1.5, borderColor: Colors.secondary,
    backgroundColor: 'white', marginHorizontal: 10,
  },
  clockBox: {
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderRadius: 12, paddingHorizontal: 14, paddingVertical: 8,
    alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)',
  },
  clockTime: { fontSize: 18, color: Colors.secondary, fontFamily: 'PlusJakartaSans_600SemiBold' },
  clockLabel: { fontSize: 10, color: 'rgba(255,255,255,0.6)', fontFamily: 'PlusJakartaSans_400Regular' },
  dateRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10, marginBottom: 12 },
  dateMasehi: { fontSize: 12, color: 'rgba(255,255,255,0.85)', fontFamily: 'PlusJakartaSans_400Regular' },
  dateSep: { color: Colors.secondaryLight, fontSize: 12 },
  dateHijri: { fontSize: 12, color: Colors.secondaryLight, fontFamily: 'Amiri_400Regular' },
  progressWrap: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  progressBg: { flex: 1, height: 4, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 2, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: Colors.secondary, borderRadius: 2 },
  progressLabel: { fontSize: 10, color: 'rgba(255,255,255,0.6)', fontFamily: 'PlusJakartaSans_400Regular', minWidth: 70 },

  scroll: { flex: 1 },
  scrollContent: { paddingTop: 16, paddingBottom: 32 },

  // Summary chips
  summaryRow: { flexDirection: 'row', paddingHorizontal: 16, gap: 8, marginBottom: 12, flexWrap: 'wrap' },
  summaryChip: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 20 },
  summaryChipText: { fontSize: 12, fontFamily: 'PlusJakartaSans_600SemiBold' },
  activeDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.warning },

  // Active session
  activeSessionCard: {
    marginHorizontal: 16, marginBottom: 12,
    backgroundColor: Colors.primaryDark, borderRadius: 16, padding: 16,
    borderWidth: 1, borderColor: Colors.secondary, elevation: 4,
  },
  activeSessionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  activePulse: { width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.secondary, marginRight: 8 },
  activeSessionTitle: { fontSize: 12, color: Colors.secondaryLight, fontFamily: 'PlusJakartaSans_600SemiBold', letterSpacing: 0.5 },
  activeSubject: { fontSize: 18, color: Colors.textOnPrimary, fontFamily: 'PlusJakartaSans_600SemiBold', marginBottom: 10 },
  activeRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  labBadgeSmall: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 10 },
  labBadgeSmallText: { fontSize: 12, fontFamily: 'PlusJakartaSans_600SemiBold' },
  activeDetail: { fontSize: 13, color: 'rgba(255,255,255,0.7)', fontFamily: 'PlusJakartaSans_400Regular' },

  // Quote card
  quoteCard: {
    marginHorizontal: 16, marginBottom: 20,
    backgroundColor: Colors.cardWarm, borderRadius: 16, flexDirection: 'row', overflow: 'hidden',
    elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4,
    borderWidth: 1, borderColor: Colors.borderLight,
  },
  quoteAccent: { width: 5, backgroundColor: Colors.secondary },
  quoteInner: { flex: 1, padding: 16 },
  quoteLabel: { fontSize: 12, color: Colors.secondary, fontFamily: 'PlusJakartaSans_600SemiBold', marginBottom: 8 },
  quoteText: { fontSize: 14, color: Colors.text, fontFamily: 'Amiri_400Regular', lineHeight: 22, textAlign: 'right' },

  // Section header
  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginHorizontal: 20, marginBottom: 10,
  },
  sectionTitle: { fontSize: 16, color: Colors.primaryDark, fontFamily: 'PlusJakartaSans_600SemiBold' },
  countBadge: { backgroundColor: Colors.primaryPale, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12 },
  countBadgeText: { fontSize: 12, color: Colors.primary, fontFamily: 'PlusJakartaSans_600SemiBold' },

  // Empty
  emptyCard: {
    marginHorizontal: 16, backgroundColor: Colors.card, borderRadius: 16,
    padding: 40, alignItems: 'center',
    elevation: 1, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 3,
    borderWidth: 1, borderColor: Colors.borderLight,
  },
  emptyIcon: { fontSize: 52, marginBottom: 14 },
  emptyTitle: { fontSize: 16, color: Colors.text, fontFamily: 'PlusJakartaSans_600SemiBold', marginBottom: 6 },
  emptyDesc: { fontSize: 13, color: Colors.textSecondary, fontFamily: 'PlusJakartaSans_400Regular', textAlign: 'center' },
});

export default HomeScreen;