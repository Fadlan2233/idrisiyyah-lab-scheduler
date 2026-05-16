/**
 * utils/dateUtils.ts
 * Utilitas untuk operasi tanggal Masehi.
 */

/** Daftar nama hari dalam bahasa Indonesia */
const INDONESIAN_DAYS = [
  'Ahad',    // Sunday = 0
  'Senin',   // Monday = 1
  'Selasa',  // Tuesday = 2
  'Rabu',    // Wednesday = 3
  'Kamis',   // Thursday = 4
  'Jumat',   // Friday = 5
  'Sabtu',   // Saturday = 6
];

/** Daftar nama bulan dalam bahasa Indonesia */
const INDONESIAN_MONTHS = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

/**
 * Mengembalikan nama hari ini dalam bahasa Indonesia.
 * Contoh: "Senin"
 */
export const getTodayIndonesianDay = (): string => {
  const today = new Date();
  return INDONESIAN_DAYS[today.getDay()];
};

/**
 * Mengembalikan nama hari dari objek Date dalam bahasa Indonesia.
 */
export const getDayFromDate = (date: Date): string => {
  return INDONESIAN_DAYS[date.getDay()];
};

/**
 * Memformat waktu dari string "HH:MM" ke tampilan "HH:MM WIB".
 */
export const formatTime = (time: string): string => {
  return `${time} WIB`;
};

/**
 * Mengembalikan rentang waktu yang diformat, misal "07:30 - 08:40 WIB".
 */
export const formatTimeRange = (start: string, end: string): string => {
  return `${start} - ${end} WIB`;
};

/**
 * Mengembalikan objek Date untuk besok.
 */
export const getTomorrow = (): Date => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return tomorrow;
};

/**
 * Mengembalikan tanggal hari ini dalam format "DD MMMM YYYY".
 * Contoh: "14 Mei 2026"
 */
export const formatDateIndonesian = (date: Date): string => {
  const day = date.getDate();
  const month = INDONESIAN_MONTHS[date.getMonth()];
  const year = date.getFullYear();
  return `${day} ${month} ${year}`;
};

/**
 * Mengecek apakah hari ini adalah Jumat.
 */
export const isFriday = (date: Date): boolean => {
  return date.getDay() === 5;
};

/**
 * Mendapatkan tanggal Senin minggu ini.
 */
export const getMondayThisWeek = (): Date => {
  const today = new Date();
  const day = today.getDay();
  // Jika Ahad (0), mundur ke Senin minggu lalu? Tidak, di pesantren minggu dimulai dari Senin.
  // Di Indonesia, minggu biasanya Senin–Ahad. Kita anggap Senin=1.
  const diff = day === 0 ? 6 : day - 1; // Jika Ahad, mundur 6 hari ke Senin
  const monday = new Date(today);
  monday.setDate(today.getDate() - diff);
  monday.setHours(0, 0, 0, 0);
  return monday;
};

/**
 * Mendapatkan tanggal Ahad minggu ini.
 */
export const getSundayThisWeek = (): Date => {
  const monday = getMondayThisWeek();
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  sunday.setHours(23, 59, 59, 999);
  return sunday;
};