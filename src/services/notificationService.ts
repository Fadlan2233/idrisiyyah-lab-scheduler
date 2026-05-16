/**
 * services/notificationService.ts — v2.1
 * - Notifikasi muncul saat HP terkunci (lockscreenVisibility PUBLIC semua channel)
 * - Notifikasi sesi lebih informatif (emoji, format rapi)
 * - Priority MAX agar tidak tertahan sistem
 */

import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { Session } from '../types';
import { getTomorrow, getDayFromDate } from '../utils/dateUtils';
import { getSessionsForDay } from './scheduleService';
import { motivationalQuotes } from '../constants/quotes';

/** Konfigurasi handler notifikasi saat diterima (foreground). */
export const configureNotifications = async (): Promise<void> => {
  const { status } = await Notifications.requestPermissionsAsync();
  if (status !== 'granted') {
    console.warn('Izin notifikasi tidak diberikan.');
    return;
  }

  // Handler saat notifikasi diterima saat app terbuka
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });

  if (Platform.OS === 'android') {
    try {
      // Channel sesi — HIGH importance, tampil di lockscreen
      await Notifications.setNotificationChannelAsync('session-reminders', {
        name: 'Pengingat Sesi Lab',
        importance: Notifications.AndroidImportance.MAX,       // MAX agar tidak ditahan
        sound: 'reminder',          // tanpa .mp3 — Android res/raw convention
        vibrationPattern: [0, 300, 200, 300],
        lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,  // tampil di lockscreen
        bypassDnd: false,
        enableLights: true,
        lightColor: '#C9A84C',                                 // lampu notif warna emas
      });

      // Channel harian — juga PUBLIC agar tampil di lockscreen
      await Notifications.setNotificationChannelAsync('daily-reminder', {
        name: 'Pengingat Harian',
        importance: Notifications.AndroidImportance.HIGH,
        sound: 'reminder',          // tanpa .mp3
        vibrationPattern: [0, 250, 150, 250],
        lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,  // ← fix: sebelumnya tidak ada
        enableLights: true,
        lightColor: '#0A5C36',
      });

    } catch (channelError) {
      console.warn('Gagal setup channel custom, fallback:', channelError);
      await Notifications.setNotificationChannelAsync('session-reminders', {
        name: 'Pengingat Sesi Lab',
        importance: Notifications.AndroidImportance.HIGH,
        sound: 'reminder',
        lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
      });
      await Notifications.setNotificationChannelAsync('daily-reminder', {
        name: 'Pengingat Harian',
        importance: Notifications.AndroidImportance.DEFAULT,
        sound: 'reminder',
        lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
      });
    }
  }
};

/** Membatalkan semua notifikasi yang sudah terjadwal. */
export const cancelAllScheduledNotifications = async (): Promise<void> => {
  await Notifications.cancelAllScheduledNotificationsAsync();
};

/**
 * Menjadwalkan pengingat 15 & 5 menit sebelum setiap sesi.
 * Notifikasi tampil di lockscreen dengan info lengkap.
 */
export const scheduleSessionReminders = async (sessions: Session[]): Promise<void> => {
  await cancelAllScheduledNotifications();

  if (!sessions || sessions.length === 0) return;

  const now = new Date();

  for (const session of sessions) {
    const [hours, minutes] = session.waktu_mulai.split(':').map(Number);
    const sessionStart = new Date();
    sessionStart.setHours(hours, minutes, 0, 0);

    if (sessionStart <= now) continue;

    const labName = session.lab || 'Lab';

    // ── Pengingat 15 menit ──
    const reminder15 = new Date(sessionStart.getTime() - 15 * 60 * 1000);
    if (reminder15 > now) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '⏰ 15 Menit Lagi — Siapkan Lab!',
          body: `${session.mata_pelajaran} • ${labName} • Kelas ${session.kelas}\nPukul ${session.waktu_mulai}–${session.waktu_selesai} WIB`,
          sound: 'reminder.mp3',    // iOS pakai ekstensi, Android ikut channel
          data: { type: 'session-reminder', sessionId: session.mata_pelajaran },
          // Android: tampil penuh di lockscreen
          ...(Platform.OS === 'android' && {
            android: {
              channelId: 'session-reminders',
              priority: 'max',
              sticky: false,
              color: '#0A5C36',
              smallIcon: 'notification_icon',
            },
          }),
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: reminder15,
        },
      });
    }

    // ── Pengingat 5 menit ──
    const reminder5 = new Date(sessionStart.getTime() - 5 * 60 * 1000);
    if (reminder5 > now) {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '🔔 Segera Mulai — 5 Menit Lagi!',
          body: `${session.mata_pelajaran} • ${labName} • Kelas ${session.kelas}\nBismillah, Ustadz. Waktunya mengajar!`,
          sound: 'reminder.mp3',
          data: { type: 'session-reminder-urgent', sessionId: session.mata_pelajaran },
          ...(Platform.OS === 'android' && {
            android: {
              channelId: 'session-reminders',
              priority: 'max',
              color: '#C9A84C',
            },
          }),
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: reminder5,
        },
      });
    }
  }
};

/**
 * Menjadwalkan pengingat harian — ringkasan jadwal besok atau kutipan.
 * Tampil di lockscreen dengan info jadwal lengkap.
 */
export const scheduleDailyReminder = async (
  hour: number,
  minute: number,
  teacherName: string
): Promise<void> => {
  const tomorrow = getTomorrow();
  const tomorrowDay = getDayFromDate(tomorrow);
  const tomorrowSessions = getSessionsForDay(teacherName, tomorrowDay);

  let title: string;
  let bodyText: string;

  if (tomorrowSessions.length > 0) {
    title = `📋 Jadwal Lab Besok — ${tomorrowDay} (${tomorrowSessions.length} sesi)`;
    const summary = tomorrowSessions
      .map((s: Session) => `• ${s.waktu_mulai}  ${s.mata_pelajaran} · ${s.kelas} · ${s.lab}`)
      .join('\n');
    bodyText = summary;
  } else {
    title = '📿 Idrisiyyah Lab Scheduler';
    const randomIndex = Math.floor(Math.random() * motivationalQuotes.length);
    bodyText = motivationalQuotes[randomIndex];
  }

  await Notifications.scheduleNotificationAsync({
    content: {
      title,
      body: bodyText,
      sound: 'reminder.mp3',
      data: { type: 'daily-reminder' },
      ...(Platform.OS === 'android' && {
        android: {
          channelId: 'daily-reminder',
          priority: 'high',
          color: '#0A5C36',
          // Tampilkan teks panjang (expanded notification)
          style: {
            type: 'bigText',
            text: bodyText,
            title,
          },
        },
      }),
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
    },
  });
};