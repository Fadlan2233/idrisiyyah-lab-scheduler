/**
 * utils/hijriUtils.ts
 * Utilitas untuk konversi dan format tanggal Hijriah menggunakan moment-hijri.
 * Karena kompatibilitas, kita implementasikan manual sederhana
 * dengan tabel perkiraan offset. Untuk produksi, gunakan moment-hijri.
 */

/**
 * Untuk keperluan demo, kita gunakan pendekatan sederhana.
 * Dalam produksi, gunakan:
 *   import moment from 'moment-hijri';
 *   export const getHijriToday = (): string => moment().format('iD iMMMM iYYYY H');
 */

// Kita akan mengimpor moment-hijri secara dinamis untuk menghindari error bundling.
// Implementasi fallback jika library tidak tersedia.

let hijriModule: any = null;

try {
  hijriModule = require('moment-hijri');
} catch (e) {
  // Fallback: gunakan perhitungan manual sederhana
  console.warn('moment-hijri tidak tersedia, menggunakan perkiraan Hijriah.');
}

/**
 * Mengembalikan tanggal Hijriah hari ini dalam format string.
 * Contoh: "12 Dzulqa'dah 1447 H"
 */
export const getHijriToday = (): string => {
  if (hijriModule && hijriModule.default) {
    const moment = hijriModule.default;
    return moment().format('iD iMMMM iYYYY H');
  }
  // Fallback sederhana
  return getApproximateHijri(new Date());
};

/**
 * Mengembalikan tanggal Hijriah untuk tanggal tertentu.
 */
export const getHijriDate = (date: Date): string => {
  if (hijriModule && hijriModule.default) {
    const moment = hijriModule.default;
    return moment(date).format('iD iMMMM iYYYY H');
  }
  return getApproximateHijri(date);
};

/**
 * Mengembalikan angka hari Hijriah saja (1-30).
 */
export const getHijriDay = (date: Date): number => {
  if (hijriModule && hijriModule.default) {
    const moment = hijriModule.default;
    return parseInt(moment(date).format('iD'), 10);
  }
  return approximateHijriDay(date);
};

// ============================================================
// IMPLEMENTASI FALLBACK SEDERHANA
// Perkiraan kasar: 1 Muharram 1447 H ≈ 27 Juni 2025
// Ini hanya perkiraan, tidak akurat untuk produksi.
// ============================================================

const HIJRI_MONTHS = [
  'Muharram', 'Shafar', "Rabi'ul Awal", "Rabi'ul Akhir",
  'Jumadil Awal', 'Jumadil Akhir', 'Rajab', "Sya'ban",
  'Ramadhan', 'Syawwal', "Dzulqa'dah", 'Dzulhijjah',
];

// Tanggal 1 Muharram 1447 H diperkirakan jatuh pada 27 Juni 2025
const HIJRI_EPOCH = new Date(2025, 5, 27).getTime(); // 27 Juni 2025
const HIJRI_YEAR_START = 1447;
const HIJRI_YEAR_DAYS = 354; // Rata-rata tahun Hijriah

const approximateHijriDay = (date: Date): number => {
  const diffMs = date.getTime() - HIJRI_EPOCH;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  let remaining = diffDays;
  let year = HIJRI_YEAR_START;
  // Kurangi per tahun
  while (remaining >= HIJRI_YEAR_DAYS) {
    remaining -= HIJRI_YEAR_DAYS;
    year++;
  }
  // remaining adalah hari dalam tahun Hijriah
  const monthLengths = [30, 29, 30, 29, 30, 29, 30, 29, 30, 29, 30, 29];
  let month = 0;
  for (let i = 0; i < 12; i++) {
    if (remaining < monthLengths[i]) {
      month = i;
      break;
    }
    remaining -= monthLengths[i];
  }
  return remaining + 1; // Hari ke-1 sampai 29/30
};

const getApproximateHijri = (date: Date): string => {
  const diffMs = date.getTime() - HIJRI_EPOCH;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  let remaining = diffDays;
  let year = HIJRI_YEAR_START;
  while (remaining >= HIJRI_YEAR_DAYS) {
    remaining -= HIJRI_YEAR_DAYS;
    year++;
  }
  const monthLengths = [30, 29, 30, 29, 30, 29, 30, 29, 30, 29, 30, 29];
  let monthIdx = 0;
  let day = remaining;
  for (let i = 0; i < 12; i++) {
    if (day < monthLengths[i]) {
      monthIdx = i;
      break;
    }
    day -= monthLengths[i];
  }
  return `${day + 1} ${HIJRI_MONTHS[monthIdx]} ${year} H`;
};