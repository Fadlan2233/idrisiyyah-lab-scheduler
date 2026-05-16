/**
 * services/scheduleService.ts
 * Layanan untuk mengakses dan memfilter data jadwal lab dari file JSON.
 * 100% offline, tidak memerlukan koneksi internet.
 */

import { Session, JadwalData } from '../types';
import { getTodayIndonesianDay, getDayFromDate } from '../utils/dateUtils';

// Impor data JSON langsung (Expo bundler mendukung import JSON)
import jadwalDataRaw from '../../assets/jadwal_lab_lengkap.json';

/** Cast data JSON ke tipe yang tepat */
const jadwalData = jadwalDataRaw as unknown as JadwalData;

/**
 * Mendapatkan sesi untuk guru tertentu pada hari ini.
 * Jika hari Jumat, langsung kembalikan array kosong.
 * @param teacherName Nama lengkap guru
 * @returns Array sesi yang diampu guru pada hari ini
 */
export const getTodaySessions = (teacherName: string): Session[] => {
  const today = getTodayIndonesianDay();

  // Jumat tidak ada jadwal
  if (today === 'Jumat') {
    return [];
  }

  return getSessionsForDay(teacherName, today);
};

/**
 * Mendapatkan sesi untuk guru tertentu pada hari dan tanggal tertentu.
 * @param teacherName Nama lengkap guru
 * @param date Objek Date yang ingin dicek
 * @returns Array sesi pada tanggal tersebut
 */
export const getSessionsForDate = (teacherName: string, date: Date): Session[] => {
  const dayName = getDayFromDate(date);

  if (dayName === 'Jumat') {
    return [];
  }

  return getSessionsForDay(teacherName, dayName);
};

/**
 * Helper: mengambil sesi guru pada hari tertentu dari data JSON.
 * Di-export agar bisa digunakan oleh notificationService.
 */
export const getSessionsForDay = (teacherName: string, dayName: string): Session[] => {
  const result: Session[] = [];

  // Cek apakah hari ada dalam data
  if (!jadwalData.jadwal_lab[dayName]) {
    return result;
  }

  const labsForDay = jadwalData.jadwal_lab[dayName];

  // Iterasi semua lab pada hari tersebut
  for (const [labName, sessions] of Object.entries(labsForDay)) {
    if (!Array.isArray(sessions)) continue;

    for (const session of sessions) {
      // Filter: guru mengandung teacherName (case-insensitive partial match)
      // Karena nama guru bisa memiliki variasi penulisan
      if (
        session.guru &&
        session.guru.toLowerCase().includes(teacherName.toLowerCase())
      ) {
        result.push({
          ...session,
          lab: labName,
          hari: dayName,
        });
      }
    }
  }

  // Urutkan berdasarkan sesi_mulai
  result.sort((a, b) => a.sesi_mulai - b.sesi_mulai);

  return result;
};

/**
 * Mendapatkan semua nama guru unik dari seluruh data jadwal.
 * @returns Array nama guru unik, terurut alfabetis
 */
export const getAllTeacherNames = (): string[] => {
  const teacherSet = new Set<string>();

  for (const dayData of Object.values(jadwalData.jadwal_lab)) {
    for (const sessions of Object.values(dayData)) {
      if (!Array.isArray(sessions)) continue;
      for (const session of sessions) {
        if (session.guru && session.guru.trim()) {
          teacherSet.add(session.guru.trim());
        }
      }
    }
  }

  return Array.from(teacherSet).sort((a, b) => a.localeCompare(b, 'id'));
};

/**
 * Menghitung jumlah sesi untuk guru tertentu dalam minggu ini (Senin–Ahad).
 * @param teacherName Nama lengkap guru
 * @returns Jumlah sesi
 */
export const getWeeklySessionCount = (teacherName: string): number => {
  const days = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Sabtu', 'Ahad'];
  let total = 0;

  for (const day of days) {
    if (!jadwalData.jadwal_lab[day]) continue;

    const labsForDay = jadwalData.jadwal_lab[day];
    for (const sessions of Object.values(labsForDay)) {
      if (!Array.isArray(sessions)) continue;
      for (const session of sessions) {
        if (
          session.guru &&
          session.guru.toLowerCase().includes(teacherName.toLowerCase())
        ) {
          total++;
        }
      }
    }
  }

  return total;
};

/**
 * Mendapatkan semua sesi untuk semua guru pada hari tertentu.
 * Berguna untuk pengecekan apakah suatu hari memiliki jadwal.
 */
export const getSessionsForDayAll = (dayName: string): Session[] => {
  const result: Session[] = [];

  if (!jadwalData.jadwal_lab[dayName]) return result;

  const labsForDay = jadwalData.jadwal_lab[dayName];
  for (const [labName, sessions] of Object.entries(labsForDay)) {
    if (!Array.isArray(sessions)) continue;
    for (const session of sessions) {
      result.push({ ...session, lab: labName, hari: dayName });
    }
  }

  return result;
};

/**
 * Mendapatkan hari-hari yang memiliki jadwal untuk guru tertentu.
 * Mengembalikan array nama hari Indonesia.
 */
export const getActiveDaysForTeacher = (teacherName: string): string[] => {
  const allDays = ['Senin', 'Selasa', 'Rabu', 'Kamis', 'Sabtu', 'Ahad'];
  const activeDays: string[] = [];

  for (const day of allDays) {
    const sessions = getSessionsForDay(teacherName, day);
    if (sessions.length > 0) {
      activeDays.push(day);
    }
  }

  return activeDays;
};