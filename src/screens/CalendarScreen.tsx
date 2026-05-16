/**
 * screens/CalendarScreen.tsx — Revamp v2 (Islami & Elegan)
 * Bug Android Boolean sudah diperbaiki.
 */

import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView,
  ScrollView, StatusBar, TouchableOpacity,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Calendar, DateData } from 'react-native-calendars';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/colors';
import { getHijriDay } from '../utils/hijriUtils';
import { getSessionsForDate, getActiveDaysForTeacher } from '../services/scheduleService';
import SessionCard from '../components/SessionCard';
import { Session } from '../types';

type MarkedDay = {
  marked?: boolean;
  dotColor?: string;
  selected?: boolean;
  selectedColor?: string;
};

const formatDateString = (date: Date): string => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const formatDisplayDate = (dateStr: string): string => {
  const [y, m, d] = dateStr.split('-');
  const months = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Agu','Sep','Okt','Nov','Des'];
  return `${parseInt(d)} ${months[parseInt(m) - 1]} ${y}`;
};

const CalendarScreen: React.FC = () => {
  const [teacherName, setTeacherName] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedSessions, setSelectedSessions] = useState<Session[]>([]);
  const [markedDates, setMarkedDates] = useState<{ [key: string]: MarkedDay }>({});

  useFocusEffect(
    useCallback(() => {
      const loadData = async () => {
        const name = await AsyncStorage.getItem('@teacher_name');
        if (!name) return;
        setTeacherName(name);
        const activeDays = getActiveDaysForTeacher(name);
        const marks: { [key: string]: MarkedDay } = {};
        const now = new Date();
        const startDate = new Date(now.getFullYear() - 1, 0, 1);
        const endDate = new Date(now.getFullYear() + 1, 11, 31);
        for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
          const dayName = ['Ahad','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'][d.getDay()];
          if (activeDays.includes(dayName)) {
            marks[formatDateString(new Date(d))] = { marked: true, dotColor: Colors.secondary };
          }
        }
        setMarkedDates(marks);
      };
      loadData();
    }, [])
  );

  const handleDayPress = async (day: DateData) => {
    setSelectedDate(day.dateString);
    const name = await AsyncStorage.getItem('@teacher_name');
    if (!name) return;
    const sessions = getSessionsForDate(name, new Date(day.dateString));
    setSelectedSessions(sessions);
  };

  const computedMarkedDates = selectedDate
    ? {
        ...markedDates,
        [selectedDate]: {
          ...(markedDates[selectedDate] || {}),
          marked: !!(markedDates[selectedDate]?.marked),
          selected: true,
          selectedColor: Colors.primary,
        },
      }
    : markedDates;

  const todayStr = formatDateString(new Date());

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primaryDark} />

      <View style={styles.header}>
        <View style={styles.ornamentTL} />
        <View style={styles.ornamentBR} />
        <Text style={styles.headerArabic}>الرُّزْنَامَةُ الأَكَادِيمِيَّةُ</Text>
        <Text style={styles.headerTitle}>Kalender Akademik</Text>
        <Text style={styles.headerSubtitle}>Dilengkapi Tanggal Hijriah</Text>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>

        <View style={styles.calendarCard}>
          <Calendar
            current={todayStr}
            minDate="2025-01-01"
            maxDate="2027-12-31"
            onDayPress={handleDayPress}
            markedDates={computedMarkedDates}
            dayComponent={({ date, state }: any) => {
              if (!date) return <View style={styles.dayCell} />;
              const dateObj = new Date(date.year, date.month - 1, date.day);
              const hijriDay = getHijriDay(dateObj);
              const isToday = date.dateString === todayStr;
              const isDisabled = state === 'disabled';
              const isSelected = date.dateString === selectedDate;
              const hasSession = !!(markedDates[date.dateString]?.marked);

              return (
                <TouchableOpacity
                  style={[
                    styles.dayCell,
                    isToday && !isSelected && styles.todayCell,
                    isSelected && styles.selectedCell,
                  ]}
                  onPress={() => handleDayPress({
                    dateString: date.dateString, day: date.day,
                    month: date.month, year: date.year, timestamp: 0,
                  })}
                  activeOpacity={0.7}
                >
                  <Text style={[
                    styles.dayNumber,
                    isToday && !isSelected && styles.todayText,
                    isDisabled && styles.disabledText,
                    isSelected && styles.selectedText,
                  ]}>
                    {date.day}
                  </Text>
                  <Text style={[styles.hijriNumber, isSelected && styles.selectedText]}>
                    {hijriDay}
                  </Text>
                  {hasSession && !isSelected && (
                    <View style={[styles.dot, isToday && styles.dotToday]} />
                  )}
                </TouchableOpacity>
              );
            }}
            theme={{
              backgroundColor: Colors.card,
              calendarBackground: Colors.card,
              textSectionTitleColor: Colors.primary,
              todayTextColor: Colors.primary,
              dayTextColor: Colors.text,
              textDisabledColor: Colors.textMuted,
              arrowColor: Colors.primary,
              monthTextColor: Colors.primaryDark,
              textDayFontFamily: 'PlusJakartaSans_600SemiBold',
              textMonthFontFamily: 'PlusJakartaSans_600SemiBold',
              textDayHeaderFontFamily: 'PlusJakartaSans_600SemiBold',
              textDayFontSize: 13,
              textMonthFontSize: 15,
              textDayHeaderFontSize: 11,
            }}
          />
        </View>

        {/* Legend */}
        <View style={styles.legendRow}>
          <View style={styles.legendItem}>
            <View style={styles.legendDot} />
            <Text style={styles.legendText}>Ada Jadwal</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendCircle, { backgroundColor: Colors.primary }]} />
            <Text style={styles.legendText}>Dipilih</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendCircle, { backgroundColor: Colors.primaryPale, borderWidth: 1.5, borderColor: Colors.primary }]} />
            <Text style={styles.legendText}>Hari Ini</Text>
          </View>
        </View>

        {/* Sesi */}
        <View style={styles.sessionsSection}>
          {selectedDate ? (
            <>
              <View style={styles.sessionsTitleRow}>
                <Ionicons name="calendar" size={16} color={Colors.primary} />
                <Text style={styles.sessionsTitle}>{formatDisplayDate(selectedDate)}</Text>
                <View style={styles.countBadge}>
                  <Text style={styles.countBadgeText}>{selectedSessions.length} sesi</Text>
                </View>
              </View>
              {selectedSessions.length === 0 ? (
                <View style={styles.emptyCard}>
                  <Text style={styles.emptyIcon}>📭</Text>
                  <Text style={styles.emptyTitle}>Tidak Ada Jadwal</Text>
                  <Text style={styles.emptyDesc}>Tidak ada sesi lab pada tanggal ini.</Text>
                </View>
              ) : (
                selectedSessions.map((session, index) => (
                  <SessionCard key={`cal-session-${index}`} session={session} />
                ))
              )}
            </>
          ) : (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyIcon}>👆</Text>
              <Text style={styles.emptyTitle}>Pilih Tanggal</Text>
              <Text style={styles.emptyDesc}>Ketuk tanggal di kalender untuk melihat jadwal.</Text>
            </View>
          )}
        </View>

        <View style={{ height: 32 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  header: {
    backgroundColor: Colors.primary,
    paddingTop: 12, paddingBottom: 24, paddingHorizontal: 20,
    alignItems: 'center', borderBottomLeftRadius: 32, borderBottomRightRadius: 32,
    overflow: 'hidden', elevation: 8, shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8,
  },
  ornamentTL: { position: 'absolute', top: -30, left: -30, width: 90, height: 90, borderRadius: 45, borderWidth: 20, borderColor: Colors.ornament },
  ornamentBR: { position: 'absolute', bottom: -40, right: -20, width: 120, height: 120, borderRadius: 60, borderWidth: 25, borderColor: Colors.ornament },
  headerArabic: { fontSize: 14, color: Colors.secondaryLight, fontFamily: 'Amiri_400Regular', marginBottom: 6 },
  headerTitle: { fontSize: 20, color: Colors.textOnPrimary, fontFamily: 'PlusJakartaSans_600SemiBold' },
  headerSubtitle: { fontSize: 12, color: 'rgba(255,255,255,0.65)', fontFamily: 'PlusJakartaSans_400Regular', marginTop: 4 },
  scroll: { flex: 1 },
  calendarCard: {
    marginHorizontal: 16, marginTop: 16, backgroundColor: Colors.card,
    borderRadius: 20, padding: 8, elevation: 3, overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 6,
    borderWidth: 1, borderColor: Colors.borderLight,
  },
  dayCell: { alignItems: 'center', justifyContent: 'center', width: 38, height: 46 },
  todayCell: { backgroundColor: Colors.primaryPale, borderRadius: 19, borderWidth: 1.5, borderColor: Colors.primary },
  selectedCell: { backgroundColor: Colors.primary, borderRadius: 19 },
  dayNumber: { fontSize: 13, color: Colors.text, fontFamily: 'PlusJakartaSans_600SemiBold' },
  todayText: { color: Colors.primary },
  disabledText: { color: Colors.textMuted },
  selectedText: { color: Colors.textOnPrimary },
  hijriNumber: { fontSize: 9, color: Colors.textMuted, fontFamily: 'Amiri_400Regular', marginTop: 1 },
  dot: { width: 5, height: 5, borderRadius: 2.5, backgroundColor: Colors.secondary, marginTop: 1 },
  dotToday: { backgroundColor: Colors.primary },
  legendRow: { flexDirection: 'row', justifyContent: 'center', gap: 20, marginTop: 14, marginBottom: 4 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: Colors.secondary },
  legendCircle: { width: 18, height: 18, borderRadius: 9 },
  legendText: { fontSize: 11, color: Colors.textMuted, fontFamily: 'PlusJakartaSans_400Regular' },
  sessionsSection: { marginTop: 16, marginHorizontal: 16 },
  sessionsTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  sessionsTitle: { fontSize: 15, color: Colors.primaryDark, fontFamily: 'PlusJakartaSans_600SemiBold', flex: 1 },
  countBadge: { backgroundColor: Colors.primaryPale, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12 },
  countBadgeText: { fontSize: 12, color: Colors.primary, fontFamily: 'PlusJakartaSans_600SemiBold' },
  emptyCard: {
    backgroundColor: Colors.card, borderRadius: 16, padding: 32, alignItems: 'center',
    borderWidth: 1, borderColor: Colors.borderLight, elevation: 1,
  },
  emptyIcon: { fontSize: 40, marginBottom: 12 },
  emptyTitle: { fontSize: 15, color: Colors.text, fontFamily: 'PlusJakartaSans_600SemiBold', marginBottom: 6 },
  emptyDesc: { fontSize: 13, color: Colors.textMuted, fontFamily: 'PlusJakartaSans_400Regular', textAlign: 'center' },
});

export default CalendarScreen;