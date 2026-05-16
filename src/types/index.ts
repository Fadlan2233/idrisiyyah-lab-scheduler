/**
 * types/index.ts
 * Definisi tipe/interface untuk seluruh aplikasi Idrisiyyah Lab Scheduler.
 */

/** Representasi satu sesi mengajar di lab */
export interface Session {
  /** Nomor sesi mulai (1-9) */
  sesi_mulai: number;
  /** Nomor sesi selesai (1-9) */
  sesi_selesai: number;
  /** Waktu mulai dalam format "HH:MM" */
  waktu_mulai: string;
  /** Waktu selesai dalam format "HH:MM" */
  waktu_selesai: string;
  /** Nama kelas yang diajar */
  kelas: string;
  /** Nama mata pelajaran */
  mata_pelajaran: string;
  /** Nama lengkap guru pengampu */
  guru: string;
  /** Nama lab tempat sesi berlangsung (ditambahkan saat runtime) */
  lab?: string;
  /** Hari pelaksanaan sesi (ditambahkan saat runtime) */
  hari?: string;
}

/** Struktur jadwal per lab per hari */
export interface JadwalLabPerHari {
  [labName: string]: Session[];
}

/** Struktur jadwal keseluruhan per hari */
export interface JadwalLab {
  [hari: string]: JadwalLabPerHari;
}

/** Struktur root data JSON jadwal */
export interface JadwalData {
  institusi: string;
  berlaku_mulai: string;
  waktu_sesi: { [key: string]: string };
  jadwal_lab: JadwalLab;
}