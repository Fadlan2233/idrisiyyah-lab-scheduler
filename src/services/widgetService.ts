/**
 * services/widgetService.ts
 * Layanan untuk mengupdate widget Android.
 * Karena react-native-widgetkit mungkin tidak stabil,
 * kita buat stub yang kompatibel. Widget akan membaca dari SharedPreferences.
 * 
 * Untuk implementasi penuh, diperlukan native module.
 * Stub ini menyimpan data ke AsyncStorage yang bisa dibaca widget
 * melalui jembatan native jika tersedia.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Session } from '../types';
import { getTodaySessions } from './scheduleService';

/** Key untuk menyimpan data widget di AsyncStorage */
const WIDGET_TEACHER_KEY = 'widget_teacher';
const WIDGET_SESSIONS_KEY = 'widget_today_sessions_json';

/**
 * Update data widget dengan jadwal hari ini untuk guru tertentu.
 * Data disimpan ke AsyncStorage; widget native akan membacanya.
 * @param teacherName Nama guru yang sedang dipilih
 */
export const updateWidget = async (teacherName: string): Promise<void> => {
  try {
    // Simpan nama guru
    await AsyncStorage.setItem(WIDGET_TEACHER_KEY, teacherName);

    // Ambil sesi hari ini
    const sessions: Session[] = getTodaySessions(teacherName);

    // Simpan sesi sebagai JSON string
    await AsyncStorage.setItem(WIDGET_SESSIONS_KEY, JSON.stringify(sessions));

    console.log(`Widget diupdate: ${sessions.length} sesi untuk ${teacherName}`);
  } catch (error) {
    console.error('Gagal mengupdate widget:', error);
  }
};

/**
 * Membaca data widget dari AsyncStorage.
 * Berguna untuk debugging.
 */
export const getWidgetData = async (): Promise<{
  teacher: string | null;
  sessions: Session[];
}> => {
  try {
    const teacher = await AsyncStorage.getItem(WIDGET_TEACHER_KEY);
    const sessionsJson = await AsyncStorage.getItem(WIDGET_SESSIONS_KEY);
    const sessions: Session[] = sessionsJson ? JSON.parse(sessionsJson) : [];
    return { teacher, sessions };
  } catch {
    return { teacher: null, sessions: [] };
  }
};

/**
 * Placeholder: jika library react-native-widgetkit tersedia,
 * panggil method native untuk refresh widget.
 */
export const refreshWidgetNative = async (): Promise<void> => {
  try {
    // Coba panggil native module jika ada
    // const { WidgetKit } = require('react-native-widgetkit');
    // await WidgetKit.reloadWidget('IdrisiyyahWidget');
    console.log('Widget native refresh (stub) dipanggil.');
  } catch {
    console.log('Native widget module tidak tersedia, menggunakan AsyncStorage.');
  }
};