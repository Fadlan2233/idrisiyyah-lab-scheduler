/**
 * screens/StatsScreen.tsx — Statistik Penggunaan Lab (Screen Baru)
 * Menampilkan:
 * - Total sesi per hari (bar chart sederhana)
 * - Distribusi per lab
 * - Ringkasan mingguan guru
 * - Jam mengajar terbanyak
 */

import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  ScrollView,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/colors';
import {
  getSessionsForDay,
  getWeeklySessionCount,
  getActiveDaysForTeacher,
  getAllTeacherNames,
  getSessionsForDayAll,
} from '../services/scheduleService';

const DAYS = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Sabtu', 'Ahad'];
const LABS = ['LAB 1', 'LAB 2', 'LAB TI'];

const labColor = (lab: string) => {
  if (lab === 'LAB 1') return Colors.lab1;
  if (lab === 'LAB 2') return Colors.lab2;
  return Colors.labTI;
};

const labBg = (lab: string) => {
  if (lab === 'LAB 1') return Colors.primaryPale;
  if (lab === 'LAB 2') return Colors.secondaryPale;
  return Colors.labTIPale;
};

const StatsScreen: React.FC = () => {
  const [teacherName, setTeacherName] = useState('');
  const [myWeeklyCount, setMyWeeklyCount] = useState(0);
  const [myActiveDays, setMyActiveDays] = useState<string[]>([]);
  const [myDayData, setMyDayData] = useState<{ day: string; count: number }[]>([]);
  const [labTotals, setLabTotals] = useState<{ lab: string; count: number }[]>([]);
  const [topSubjects, setTopSubjects] = useState<{ subject: string; count: number }[]>([]);
  const [allLabDayData, setAllLabDayData] = useState<{ day: string; total: number }[]>([]);

  useFocusEffect(
    useCallback(() => {
      const load = async () => {
        const name = await AsyncStorage.getItem('@teacher_name');
        if (!name) return;
        setTeacherName(name);

        // Statistik pribadi guru
        const count = getWeeklySessionCount(name);
        setMyWeeklyCount(count);

        const activeDays = getActiveDaysForTeacher(name);
        setMyActiveDays(activeDays);

        // Sesi per hari (untuk guru ini)
        const dayData = DAYS.map(day => ({
          day,
          count: getSessionsForDay(name, day).length,
        }));
        setMyDayData(dayData);

        // Distribusi per lab (guru ini)
        const labData = LABS.map(lab => {
          let total = 0;
          for (const day of DAYS) {
            const sessions = getSessionsForDay(name, day);
            total += sessions.filter(s => s.lab === lab).length;
          }
          return { lab, count: total };
        }).filter(l => l.count > 0);
        setLabTotals(labData);

        // Mata pelajaran terbanyak
        const subjectMap: Record<string, number> = {};
        for (const day of DAYS) {
          const sessions = getSessionsForDay(name, day);
          for (const s of sessions) {
            subjectMap[s.mata_pelajaran] = (subjectMap[s.mata_pelajaran] || 0) + 1;
          }
        }
        const sorted = Object.entries(subjectMap)
          .sort((a, b) => b[1] - a[1])
          .slice(0, 4)
          .map(([subject, count]) => ({ subject, count }));
        setTopSubjects(sorted);

        // Total penggunaan lab semua guru per hari
        const allData = DAYS.map(day => ({
          day,
          total: getSessionsForDayAll(day).length,
        }));
        setAllLabDayData(allData);
      };
      load();
    }, [])
  );

  const maxDayCount = Math.max(...myDayData.map(d => d.count), 1);
  const maxAllDay = Math.max(...allLabDayData.map(d => d.total), 1);

  const firstName = teacherName ? teacherName.split(',')[0].trim().split(' ')[0] : '';

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primaryDark} />

      {/* Header */}
      <View style={styles.header}>
        <View style={styles.ornamentTL} />
        <View style={styles.ornamentBR} />
        <Text style={styles.basmallah}>الإِحْصَاءُ وَالتَّقْرِيرُ</Text>
        <Text style={styles.headerTitle}>Statistik Lab</Text>
        <Text style={styles.headerSubtitle}>Ustadz {firstName}</Text>
      </View>

      <ScrollView style={styles.scroll} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

        {/* ── Kartu Ringkasan ── */}
        <View style={styles.summaryGrid}>
          <View style={[styles.summaryCard, { backgroundColor: Colors.primaryPale, borderColor: Colors.primary }]}>
            <Ionicons name="calendar-outline" size={22} color={Colors.primary} />
            <Text style={[styles.summaryNumber, { color: Colors.primary }]}>{myWeeklyCount}</Text>
            <Text style={styles.summaryLabel}>Total Sesi{'\n'}Seminggu</Text>
          </View>
          <View style={[styles.summaryCard, { backgroundColor: Colors.secondaryPale, borderColor: Colors.secondary }]}>
            <Ionicons name="sunny-outline" size={22} color={Colors.secondary} />
            <Text style={[styles.summaryNumber, { color: Colors.secondary }]}>{myActiveDays.length}</Text>
            <Text style={styles.summaryLabel}>Hari Aktif{'\n'}Mengajar</Text>
          </View>
          <View style={[styles.summaryCard, { backgroundColor: Colors.labTIPale, borderColor: Colors.labTI }]}>
            <Ionicons name="desktop-outline" size={22} color={Colors.labTI} />
            <Text style={[styles.summaryNumber, { color: Colors.labTI }]}>{labTotals.length}</Text>
            <Text style={styles.summaryLabel}>Lab yang{'\n'}Digunakan</Text>
          </View>
        </View>

        {/* ── Bar Chart: Sesi Saya per Hari ── */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>📊  Jadwal Saya per Hari</Text>
          <View style={styles.barChart}>
            {myDayData.map(({ day, count }) => (
              <View key={day} style={styles.barItem}>
                <Text style={styles.barCount}>{count > 0 ? count : ''}</Text>
                <View style={styles.barTrack}>
                  <View
                    style={[
                      styles.barFill,
                      {
                        height: `${(count / maxDayCount) * 100}%` as any,
                        backgroundColor: count > 0 ? Colors.primary : Colors.borderLight,
                      },
                    ]}
                  />
                </View>
                <Text style={[styles.barLabel, count > 0 && styles.barLabelActive]}>
                  {day.substring(0, 3)}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* ── Distribusi Lab ── */}
        {labTotals.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>🏛️  Distribusi per Lab</Text>
            {labTotals.map(({ lab, count }) => {
              const pct = Math.round((count / myWeeklyCount) * 100);
              return (
                <View key={lab} style={styles.labRow}>
                  <View style={[styles.labDot, { backgroundColor: labColor(lab) }]} />
                  <Text style={styles.labName}>{lab}</Text>
                  <View style={styles.labBarTrack}>
                    <View style={[styles.labBarFill, { width: `${pct}%` as any, backgroundColor: labColor(lab) }]} />
                  </View>
                  <View style={[styles.labCountBadge, { backgroundColor: labBg(lab) }]}>
                    <Text style={[styles.labCountText, { color: labColor(lab) }]}>{count} sesi</Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* ── Mata Pelajaran Terbanyak ── */}
        {topSubjects.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>📚  Mata Pelajaran Terbanyak</Text>
            {topSubjects.map(({ subject, count }, i) => (
              <View key={subject} style={styles.subjectRow}>
                <View style={[styles.rankBadge, i === 0 && styles.rankGold, i === 1 && styles.rankSilver, i === 2 && styles.rankBronze]}>
                  <Text style={styles.rankText}>#{i + 1}</Text>
                </View>
                <Text style={styles.subjectName} numberOfLines={1}>{subject}</Text>
                <Text style={styles.subjectCount}>{count}×</Text>
              </View>
            ))}
          </View>
        )}

        {/* ── Kepadatan Lab Seluruh Pesantren ── */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>🕌  Kepadatan Lab Semua Kelas</Text>
          <Text style={styles.cardSubtitle}>Total sesi semua guru per hari</Text>
          <View style={styles.barChart}>
            {allLabDayData.map(({ day, total }) => (
              <View key={day} style={styles.barItem}>
                <Text style={styles.barCount}>{total > 0 ? total : ''}</Text>
                <View style={styles.barTrack}>
                  <View
                    style={[
                      styles.barFill,
                      {
                        height: `${(total / maxAllDay) * 100}%` as any,
                        backgroundColor: total > 0 ? Colors.secondary : Colors.borderLight,
                      },
                    ]}
                  />
                </View>
                <Text style={[styles.barLabel, total > 0 && styles.barLabelActive]}>
                  {day.substring(0, 3)}
                </Text>
              </View>
            ))}
          </View>
        </View>

        {/* Hari aktif detail */}
        {myActiveDays.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>📅  Hari Aktif Saya</Text>
            <View style={styles.daysWrap}>
              {DAYS.map(day => {
                const active = myActiveDays.includes(day);
                return (
                  <View key={day} style={[styles.dayChip, active ? styles.dayChipActive : styles.dayChipInactive]}>
                    <Text style={[styles.dayChipText, active ? styles.dayChipTextActive : styles.dayChipTextInactive]}>
                      {day.substring(0, 3)}
                    </Text>
                  </View>
                );
              })}
            </View>
          </View>
        )}

        <View style={{ height: 90 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },

  header: {
    backgroundColor: Colors.primary,
    paddingTop: 12, paddingBottom: 24, paddingHorizontal: 20,
    borderBottomLeftRadius: 32, borderBottomRightRadius: 32,
    alignItems: 'center', overflow: 'hidden',
    elevation: 8, shadowColor: Colors.primary,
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
  basmallah: { fontSize: 15, color: Colors.secondaryLight, fontFamily: 'Amiri_400Regular', marginBottom: 6 },
  headerTitle: { fontSize: 22, color: Colors.textOnPrimary, fontFamily: 'PlusJakartaSans_600SemiBold' },
  headerSubtitle: { fontSize: 13, color: 'rgba(255,255,255,0.7)', fontFamily: 'PlusJakartaSans_400Regular', marginTop: 4 },

  scroll: { flex: 1 },
  scrollContent: { paddingTop: 16, paddingHorizontal: 16, paddingBottom: 90 },

  // Summary grid
  summaryGrid: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  summaryCard: {
    flex: 1, borderRadius: 16, padding: 14,
    alignItems: 'center', borderWidth: 1,
    elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4,
  },
  summaryNumber: { fontSize: 26, fontFamily: 'PlusJakartaSans_600SemiBold', marginVertical: 4 },
  summaryLabel: { fontSize: 11, color: Colors.textSecondary, fontFamily: 'PlusJakartaSans_400Regular', textAlign: 'center' },

  // Card
  card: {
    backgroundColor: Colors.card, borderRadius: 16, padding: 18, marginBottom: 14,
    elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4,
    borderWidth: 1, borderColor: Colors.borderLight,
  },
  cardTitle: { fontSize: 15, color: Colors.primaryDark, fontFamily: 'PlusJakartaSans_600SemiBold', marginBottom: 14 },
  cardSubtitle: { fontSize: 12, color: Colors.textMuted, fontFamily: 'PlusJakartaSans_400Regular', marginTop: -10, marginBottom: 14 },

  // Bar chart
  barChart: { flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', height: 110, gap: 6 },
  barItem: { flex: 1, alignItems: 'center', height: '100%', justifyContent: 'flex-end' },
  barCount: { fontSize: 11, color: Colors.textSecondary, fontFamily: 'PlusJakartaSans_600SemiBold', marginBottom: 4, height: 16 },
  barTrack: { width: '100%', flex: 1, backgroundColor: Colors.borderLight, borderRadius: 6, overflow: 'hidden', justifyContent: 'flex-end' },
  barFill: { width: '100%', borderRadius: 6, minHeight: 4 },
  barLabel: { fontSize: 11, color: Colors.textMuted, fontFamily: 'PlusJakartaSans_400Regular', marginTop: 6 },
  barLabelActive: { color: Colors.primaryDark, fontFamily: 'PlusJakartaSans_600SemiBold' },

  // Lab distribution
  labRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 10 },
  labDot: { width: 10, height: 10, borderRadius: 5 },
  labName: { fontSize: 13, color: Colors.text, fontFamily: 'PlusJakartaSans_600SemiBold', width: 60 },
  labBarTrack: { flex: 1, height: 8, backgroundColor: Colors.borderLight, borderRadius: 4, overflow: 'hidden' },
  labBarFill: { height: '100%', borderRadius: 4 },
  labCountBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  labCountText: { fontSize: 11, fontFamily: 'PlusJakartaSans_600SemiBold' },

  // Subjects
  subjectRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
  rankBadge: { width: 26, height: 26, borderRadius: 13, backgroundColor: Colors.borderLight, justifyContent: 'center', alignItems: 'center' },
  rankGold: { backgroundColor: Colors.secondaryPale },
  rankSilver: { backgroundColor: '#F5F5F5' },
  rankBronze: { backgroundColor: '#FBE9E7' },
  rankText: { fontSize: 11, fontFamily: 'PlusJakartaSans_600SemiBold', color: Colors.textSecondary },
  subjectName: { flex: 1, fontSize: 13, color: Colors.text, fontFamily: 'PlusJakartaSans_400Regular' },
  subjectCount: { fontSize: 13, color: Colors.primary, fontFamily: 'PlusJakartaSans_600SemiBold' },

  // Days
  daysWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  dayChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, borderWidth: 1 },
  dayChipActive: { backgroundColor: Colors.primaryPale, borderColor: Colors.primary },
  dayChipInactive: { backgroundColor: Colors.background, borderColor: Colors.border },
  dayChipText: { fontSize: 13, fontFamily: 'PlusJakartaSans_600SemiBold' },
  dayChipTextActive: { color: Colors.primary },
  dayChipTextInactive: { color: Colors.textMuted },
});

export default StatsScreen;