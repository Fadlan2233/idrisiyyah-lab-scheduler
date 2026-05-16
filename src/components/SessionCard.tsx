/**
 * components/SessionCard.tsx — Revamp v2
 * Tambahan: status realtime (upcoming/active/done), desain lebih elegan
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../constants/colors';
import { Session } from '../types';

interface SessionCardProps {
  session: Session;
  status?: 'upcoming' | 'active' | 'done';
}

const getLabColors = (labName?: string) => {
  if (!labName) return { bg: Colors.border, text: Colors.textSecondary, border: Colors.border };
  if (labName.includes('LAB 1')) return { bg: Colors.primaryPale, text: Colors.primary, border: Colors.lab1 };
  if (labName.includes('LAB 2')) return { bg: Colors.secondaryPale, text: Colors.secondary, border: Colors.lab2 };
  if (labName.includes('TI')) return { bg: Colors.labTIPale, text: Colors.labTI, border: Colors.labTI };
  return { bg: Colors.border, text: Colors.textSecondary, border: Colors.border };
};

const SessionCard: React.FC<SessionCardProps> = ({ session, status = 'upcoming' }) => {
  const labColors = getLabColors(session.lab);
  const sesiLabel =
    session.sesi_mulai === session.sesi_selesai
      ? `Sesi ${session.sesi_mulai}`
      : `Sesi ${session.sesi_mulai}–${session.sesi_selesai}`;

  const isDone = status === 'done';
  const isActive = status === 'active';

  return (
    <View style={[
      styles.card,
      { borderLeftColor: labColors.border },
      isDone && styles.cardDone,
      isActive && styles.cardActive,
    ]}>
      {/* Status stripe untuk active */}
      {isActive && <View style={styles.activeStripe} />}

      {/* Header baris: Lab + Sesi + Status */}
      <View style={styles.headerRow}>
        <View style={[styles.labBadge, { backgroundColor: labColors.bg }]}>
          <Text style={[styles.labBadgeText, { color: labColors.text }]}>{session.lab || 'Lab'}</Text>
        </View>
        <Text style={[styles.sesiText, isDone && styles.textDone]}>{sesiLabel}</Text>
        <View style={styles.statusRight}>
          {isActive && (
            <View style={styles.activeChip}>
              <View style={styles.activeDot} />
              <Text style={styles.activeChipText}>Live</Text>
            </View>
          )}
          {isDone && <Ionicons name="checkmark-circle" size={18} color={Colors.success} />}
          {status === 'upcoming' && <Ionicons name="time-outline" size={16} color={Colors.textMuted} />}
        </View>
      </View>

      {/* Mata Pelajaran */}
      <Text style={[styles.subjectText, isDone && styles.textDone]}>{session.mata_pelajaran}</Text>

      {/* Waktu + Kelas */}
      <View style={styles.infoRow}>
        <View style={styles.infoItem}>
          <Ionicons name="time-outline" size={13} color={isDone ? Colors.textMuted : Colors.textSecondary} />
          <Text style={[styles.infoText, isDone && styles.textDone]}>
            {session.waktu_mulai} – {session.waktu_selesai} WIB
          </Text>
        </View>
        <View style={styles.infoDot} />
        <View style={styles.infoItem}>
          <Ionicons name="people-outline" size={13} color={isDone ? Colors.textMuted : Colors.textSecondary} />
          <Text style={[styles.infoText, isDone && styles.textDone]}>Kelas {session.kelas}</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 5,
    borderLeftWidth: 4,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.07,
    shadowRadius: 4,
    borderWidth: 1,
    borderColor: Colors.borderLight,
  },
  cardDone: {
    backgroundColor: '#FAFAFA',
    opacity: 0.7,
  },
  cardActive: {
    elevation: 5,
    shadowOpacity: 0.15,
    borderColor: Colors.secondary,
    backgroundColor: '#FFFEF8',
  },
  activeStripe: {
    position: 'absolute',
    top: 0, right: 0,
    width: 4, height: '100%',
    backgroundColor: Colors.secondary,
    borderTopRightRadius: 14,
    borderBottomRightRadius: 14,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  labBadge: {
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 8,
    marginRight: 10,
  },
  labBadgeText: { fontSize: 12, fontFamily: 'PlusJakartaSans_600SemiBold' },
  sesiText: { fontSize: 12, color: Colors.textSecondary, fontFamily: 'PlusJakartaSans_400Regular', flex: 1 },
  statusRight: { flexDirection: 'row', alignItems: 'center' },
  activeChip: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    backgroundColor: '#FFF8E1', paddingHorizontal: 8, paddingVertical: 3,
    borderRadius: 10, borderWidth: 1, borderColor: Colors.secondary,
  },
  activeDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: Colors.warning },
  activeChipText: { fontSize: 11, color: Colors.warning, fontFamily: 'PlusJakartaSans_600SemiBold' },

  subjectText: {
    fontSize: 16, color: Colors.primaryDark,
    fontFamily: 'PlusJakartaSans_600SemiBold', marginBottom: 8,
  },
  infoRow: { flexDirection: 'row', alignItems: 'center' },
  infoItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  infoDot: { width: 3, height: 3, borderRadius: 1.5, backgroundColor: Colors.border, marginHorizontal: 10 },
  infoText: { fontSize: 12, color: Colors.textSecondary, fontFamily: 'PlusJakartaSans_400Regular' },
  textDone: { color: Colors.textMuted },
});

export default SessionCard;