/**
 * screens/ProfileScreen.tsx — Revamp v2
 * - Desain lebih elegan
 * - Time picker modal native (mengganti Alert.prompt yang iOS-only)
 * - Notifikasi setting lebih lengkap
 */

import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, SafeAreaView, ScrollView,
  Switch, TouchableOpacity, Alert, Platform, StatusBar,
  Modal, TextInput, KeyboardAvoidingView, Image,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/colors';
import { getWeeklySessionCount, getActiveDaysForTeacher } from '../services/scheduleService';
import { scheduleDailyReminder, cancelAllScheduledNotifications } from '../services/notificationService';

const ProfileScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const [teacherName, setTeacherName] = useState('');
  const [weeklySessions, setWeeklySessions] = useState(0);
  const [activeDays, setActiveDays] = useState<string[]>([]);
  const [dailyReminder, setDailyReminder] = useState(false);
  const [reminderHour, setReminderHour] = useState(5);
  const [reminderMinute, setReminderMinute] = useState(0);
  const [timePickerVisible, setTimePickerVisible] = useState(false);
  const [tempHour, setTempHour] = useState('05');
  const [tempMinute, setTempMinute] = useState('00');

  useFocusEffect(
    useCallback(() => {
      const loadProfile = async () => {
        const name = await AsyncStorage.getItem('@teacher_name');
        if (name) {
          setTeacherName(name);
          setWeeklySessions(getWeeklySessionCount(name));
          setActiveDays(getActiveDaysForTeacher(name));
        }
        const enabled = await AsyncStorage.getItem('@daily_reminder_enabled');
        setDailyReminder(enabled === 'true');
        const savedTime = await AsyncStorage.getItem('@daily_reminder_time');
        if (savedTime) {
          const [h, m] = savedTime.split(':').map(Number);
          setReminderHour(h);
          setReminderMinute(m);
        }
      };
      loadProfile();
    }, [])
  );

  const handleToggleReminder = async (value: boolean) => {
    setDailyReminder(value);
    await AsyncStorage.setItem('@daily_reminder_enabled', String(value));
    if (value) {
      const timeStr = `${String(reminderHour).padStart(2, '0')}:${String(reminderMinute).padStart(2, '0')}`;
      await AsyncStorage.setItem('@daily_reminder_time', timeStr);
      const name = await AsyncStorage.getItem('@teacher_name');
      if (name) await scheduleDailyReminder(reminderHour, reminderMinute, name);
    } else {
      Alert.alert('Info', 'Pengingat harian dinonaktifkan.');
    }
  };

  const openTimePicker = () => {
    setTempHour(String(reminderHour).padStart(2, '0'));
    setTempMinute(String(reminderMinute).padStart(2, '0'));
    setTimePickerVisible(true);
  };

  const handleSaveTime = async () => {
    const h = parseInt(tempHour, 10);
    const m = parseInt(tempMinute, 10);
    if (isNaN(h) || h < 0 || h > 23) { Alert.alert('Error', 'Jam harus antara 0-23'); return; }
    if (isNaN(m) || m < 0 || m > 59) { Alert.alert('Error', 'Menit harus antara 0-59'); return; }
    setReminderHour(h);
    setReminderMinute(m);
    const timeStr = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    await AsyncStorage.setItem('@daily_reminder_time', timeStr);
    if (dailyReminder) {
      const name = await AsyncStorage.getItem('@teacher_name');
      if (name) await scheduleDailyReminder(h, m, name);
    }
    setTimePickerVisible(false);
    Alert.alert('Berhasil', `Pengingat diatur pukul ${timeStr}`);
  };

  const handleChangeTeacher = () => {
    Alert.alert('Ganti Guru', 'Apakah Anda yakin ingin mengganti guru?', [
      { text: 'Batal', style: 'cancel' },
      {
        text: 'Ya, Ganti', style: 'destructive',
        onPress: async () => {
          await AsyncStorage.removeItem('@teacher_name');
          await AsyncStorage.removeItem('@daily_reminder_enabled');
          await cancelAllScheduledNotifications();
          navigation.reset({ index: 0, routes: [{ name: 'SelectGuru' }] });
        },
      },
    ]);
  };

  const firstName = teacherName ? teacherName.split(',')[0].trim().split(' ')[0] : '';
  const initial = firstName ? firstName.charAt(0).toUpperCase() : '?';
  const timeStr = `${String(reminderHour).padStart(2, '0')}:${String(reminderMinute).padStart(2, '0')}`;

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="light-content" backgroundColor={Colors.primaryDark} />

      <View style={styles.header}>
        <View style={styles.ornamentTL} />
        <View style={styles.ornamentBR} />
        <Text style={styles.basmallah}>بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ</Text>
        <Text style={styles.headerTitle}>Profil Ustadz</Text>
      </View>

      <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false}>

        {/* Kartu Profil */}
        <View style={styles.profileCard}>
          <Image
            source={require('../../assets/images/logo.png')}
            style={styles.institutionLogo}
            resizeMode="contain"
          />
          <View style={styles.avatarRing}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initial}</Text>
            </View>
          </View>
          <Text style={styles.teacherName}>{teacherName}</Text>
          <Text style={styles.teacherRole}>Guru Pengampu Lab · Idrisiyyah</Text>

          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Ionicons name="book-outline" size={20} color={Colors.primary} />
              <Text style={styles.statNum}>{weeklySessions}</Text>
              <Text style={styles.statLabel}>Sesi/Minggu</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Ionicons name="sunny-outline" size={20} color={Colors.secondary} />
              <Text style={[styles.statNum, { color: Colors.secondary }]}>{activeDays.length}</Text>
              <Text style={styles.statLabel}>Hari Aktif</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Ionicons name="desktop-outline" size={20} color={Colors.labTI} />
              <Text style={[styles.statNum, { color: Colors.labTI }]}>3</Text>
              <Text style={styles.statLabel}>Lab Tersedia</Text>
            </View>
          </View>
        </View>

        {/* Notifikasi */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionTitleRow}>
            <Ionicons name="notifications-outline" size={18} color={Colors.primary} />
            <Text style={styles.sectionTitle}>Pengaturan Notifikasi</Text>
          </View>

          <View style={styles.settingRow}>
            <View style={styles.settingIcon}>
              <Ionicons name="alarm-outline" size={18} color={Colors.secondary} />
            </View>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Pengingat Harian</Text>
              <Text style={styles.settingDesc}>
                {dailyReminder ? `Aktif — setiap pukul ${timeStr}` : 'Nonaktif'}
              </Text>
            </View>
            <Switch
              value={dailyReminder}
              onValueChange={handleToggleReminder}
              trackColor={{ false: Colors.border, true: Colors.primaryLight }}
              thumbColor={dailyReminder ? Colors.secondary : '#f4f3f4'}
            />
          </View>

          {dailyReminder && (
            <TouchableOpacity style={styles.timeButton} onPress={openTimePicker}>
              <Ionicons name="time-outline" size={16} color={Colors.primary} />
              <Text style={styles.timeButtonText}>Ubah Waktu Pengingat ({timeStr})</Text>
              <Ionicons name="chevron-forward" size={14} color={Colors.primary} />
            </TouchableOpacity>
          )}

          <View style={styles.dividerLight} />

          <View style={styles.settingRow}>
            <View style={styles.settingIcon}>
              <Ionicons name="flash-outline" size={18} color={Colors.primary} />
            </View>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Pengingat Sesi</Text>
              <Text style={styles.settingDesc}>15 & 5 menit sebelum sesi (otomatis)</Text>
            </View>
            <View style={styles.autoBadge}>
              <Text style={styles.autoBadgeText}>Auto</Text>
            </View>
          </View>
        </View>

        {/* Aksi */}
        <View style={styles.sectionCard}>
          <View style={styles.sectionTitleRow}>
            <Ionicons name="settings-outline" size={18} color={Colors.primary} />
            <Text style={styles.sectionTitle}>Pengaturan Akun</Text>
          </View>

          <TouchableOpacity style={styles.actionRow} onPress={handleChangeTeacher}>
            <View style={[styles.actionIconBox, { backgroundColor: Colors.dangerPale }]}>
              <Ionicons name="swap-horizontal" size={18} color={Colors.danger} />
            </View>
            <Text style={[styles.actionText, { color: Colors.danger }]}>Ganti Guru</Text>
            <Ionicons name="chevron-forward" size={16} color={Colors.danger} />
          </TouchableOpacity>

          <View style={styles.dividerLight} />

          <TouchableOpacity
            style={styles.actionRow}
            onPress={() =>
              Alert.alert(
                'Idrisiyyah Lab Scheduler',
                'v2.0.0 — Revamp Edition\n\nAplikasi jadwal lab offline untuk ustadz Pondok Pesantren Idrisiyyah Putra.\n\nDibuat dengan ❤️ untuk Pesantren Idrisiyyah.\n© 2026'
              )
            }
          >
            <View style={[styles.actionIconBox, { backgroundColor: Colors.primaryPale }]}>
              <Ionicons name="information-circle-outline" size={18} color={Colors.primary} />
            </View>
            <Text style={[styles.actionText, { color: Colors.primary }]}>Tentang Aplikasi</Text>
            <Ionicons name="chevron-forward" size={16} color={Colors.primary} />
          </TouchableOpacity>
        </View>

        <Text style={styles.footer}>
          Idrisiyyah Lab Scheduler v2.0.0{'\n'}Pondok Pesantren Idrisiyyah Putra
        </Text>
        <View style={{ height: 30 }} />
      </ScrollView>

      {/* ── Modal Time Picker ── */}
      <Modal visible={timePickerVisible} transparent animationType="slide">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalOverlay}
        >
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Atur Waktu Pengingat</Text>
            <Text style={styles.modalSubtitle}>Pengingat harian jadwal lab besok</Text>

            <View style={styles.timeInputRow}>
              <View style={styles.timeInputBox}>
                <Text style={styles.timeInputLabel}>Jam (0–23)</Text>
                <TextInput
                  style={styles.timeInput}
                  value={tempHour}
                  onChangeText={setTempHour}
                  keyboardType="number-pad"
                  maxLength={2}
                  placeholder="05"
                  placeholderTextColor={Colors.textMuted}
                />
              </View>
              <Text style={styles.timeSeparator}>:</Text>
              <View style={styles.timeInputBox}>
                <Text style={styles.timeInputLabel}>Menit (0–59)</Text>
                <TextInput
                  style={styles.timeInput}
                  value={tempMinute}
                  onChangeText={setTempMinute}
                  keyboardType="number-pad"
                  maxLength={2}
                  placeholder="00"
                  placeholderTextColor={Colors.textMuted}
                />
              </View>
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.modalBtnCancel} onPress={() => setTimePickerVisible(false)}>
                <Text style={styles.modalBtnCancelText}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalBtnSave} onPress={handleSaveTime}>
                <Text style={styles.modalBtnSaveText}>Simpan</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.background },
  header: {
    backgroundColor: Colors.primary,
    paddingTop: 12, paddingBottom: 24, paddingHorizontal: 20,
    alignItems: 'center', borderBottomLeftRadius: 32, borderBottomRightRadius: 32,
    overflow: 'hidden',
    elevation: 8, shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8,
  },
  ornamentTL: { position: 'absolute', top: -30, left: -30, width: 90, height: 90, borderRadius: 45, borderWidth: 20, borderColor: Colors.ornament },
  ornamentBR: { position: 'absolute', bottom: -40, right: -20, width: 120, height: 120, borderRadius: 60, borderWidth: 25, borderColor: Colors.ornament },
  basmallah: { fontSize: 16, color: Colors.secondary, fontFamily: 'Amiri_700Bold', marginBottom: 6 },
  headerTitle: { fontSize: 20, color: Colors.textOnPrimary, fontFamily: 'PlusJakartaSans_600SemiBold' },
  scroll: { flex: 1, paddingHorizontal: 16 },
  institutionLogo: { width: 56, height: 56, borderRadius: 28, alignSelf: 'center', marginBottom: 12, borderWidth: 1.5, borderColor: Colors.secondary, backgroundColor: 'white' },
  profileCard: {
    backgroundColor: Colors.card, borderRadius: 20, padding: 24, alignItems: 'center',
    marginTop: 16, marginBottom: 14, elevation: 3,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 6,
    borderWidth: 1, borderColor: Colors.borderLight,
  },
  avatarRing: { width: 92, height: 92, borderRadius: 46, borderWidth: 2, borderColor: Colors.secondary, padding: 3, marginBottom: 14, justifyContent: 'center', alignItems: 'center' },
  avatar: { width: 82, height: 82, borderRadius: 41, backgroundColor: Colors.primary, justifyContent: 'center', alignItems: 'center' },
  avatarText: { fontSize: 34, color: Colors.secondary, fontFamily: 'PlusJakartaSans_600SemiBold' },
  teacherName: { fontSize: 17, color: Colors.text, fontFamily: 'PlusJakartaSans_600SemiBold', textAlign: 'center' },
  teacherRole: { fontSize: 12, color: Colors.textMuted, fontFamily: 'PlusJakartaSans_400Regular', marginTop: 4, marginBottom: 18 },
  statsRow: { flexDirection: 'row', width: '100%', paddingTop: 16, borderTopWidth: 1, borderTopColor: Colors.borderLight },
  statItem: { flex: 1, alignItems: 'center', gap: 4 },
  statDivider: { width: 1, backgroundColor: Colors.border },
  statNum: { fontSize: 20, color: Colors.primary, fontFamily: 'PlusJakartaSans_600SemiBold' },
  statLabel: { fontSize: 10, color: Colors.textMuted, fontFamily: 'PlusJakartaSans_400Regular', textAlign: 'center' },
  sectionCard: {
    backgroundColor: Colors.card, borderRadius: 16, padding: 18, marginBottom: 14,
    elevation: 2, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.06, shadowRadius: 4,
    borderWidth: 1, borderColor: Colors.borderLight,
  },
  sectionTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 16 },
  sectionTitle: { fontSize: 15, color: Colors.primaryDark, fontFamily: 'PlusJakartaSans_600SemiBold' },
  settingRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  settingIcon: { width: 36, height: 36, borderRadius: 10, backgroundColor: Colors.cardWarm, justifyContent: 'center', alignItems: 'center' },
  settingInfo: { flex: 1 },
  settingLabel: { fontSize: 14, color: Colors.text, fontFamily: 'PlusJakartaSans_600SemiBold' },
  settingDesc: { fontSize: 12, color: Colors.textMuted, fontFamily: 'PlusJakartaSans_400Regular', marginTop: 2 },
  autoBadge: { backgroundColor: Colors.primaryPale, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 10 },
  autoBadgeText: { fontSize: 11, color: Colors.primary, fontFamily: 'PlusJakartaSans_600SemiBold' },
  timeButton: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12, paddingVertical: 10, paddingHorizontal: 14, backgroundColor: Colors.primaryPale, borderRadius: 12 },
  timeButtonText: { flex: 1, fontSize: 13, color: Colors.primary, fontFamily: 'PlusJakartaSans_600SemiBold' },
  dividerLight: { height: 1, backgroundColor: Colors.borderLight, marginVertical: 14 },
  actionRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 6 },
  actionIconBox: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
  actionText: { flex: 1, fontSize: 14, fontFamily: 'PlusJakartaSans_600SemiBold' },
  footer: { textAlign: 'center', fontSize: 11, color: Colors.textMuted, fontFamily: 'PlusJakartaSans_400Regular', lineHeight: 18, marginTop: 8 },
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.45)' },
  modalCard: { backgroundColor: Colors.card, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 28, paddingBottom: Platform.OS === 'ios' ? 44 : 28 },
  modalTitle: { fontSize: 18, color: Colors.primaryDark, fontFamily: 'PlusJakartaSans_600SemiBold', textAlign: 'center', marginBottom: 6 },
  modalSubtitle: { fontSize: 13, color: Colors.textMuted, fontFamily: 'PlusJakartaSans_400Regular', textAlign: 'center', marginBottom: 28 },
  timeInputRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 16, marginBottom: 28 },
  timeInputBox: { alignItems: 'center' },
  timeInputLabel: { fontSize: 11, color: Colors.textMuted, fontFamily: 'PlusJakartaSans_400Regular', marginBottom: 8 },
  timeInput: { width: 90, height: 64, textAlign: 'center', fontSize: 32, color: Colors.primary, fontFamily: 'PlusJakartaSans_600SemiBold', backgroundColor: Colors.primaryPale, borderRadius: 16, borderWidth: 1, borderColor: Colors.primary },
  timeSeparator: { fontSize: 36, color: Colors.primary, fontFamily: 'PlusJakartaSans_600SemiBold', marginTop: 18 },
  modalButtons: { flexDirection: 'row', gap: 12 },
  modalBtnCancel: { flex: 1, paddingVertical: 14, borderRadius: 14, backgroundColor: Colors.background, alignItems: 'center', borderWidth: 1, borderColor: Colors.border },
  modalBtnCancelText: { fontSize: 15, color: Colors.textSecondary, fontFamily: 'PlusJakartaSans_600SemiBold' },
  modalBtnSave: { flex: 1, paddingVertical: 14, borderRadius: 14, backgroundColor: Colors.primary, alignItems: 'center' },
  modalBtnSaveText: { fontSize: 15, color: Colors.textOnPrimary, fontFamily: 'PlusJakartaSans_600SemiBold' },
});

export default ProfileScreen;