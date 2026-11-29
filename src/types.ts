// TS: Type alias + Union type untuk membatasi nilai status tugas yang valid
export type TaskStatus = 'Belum Selesai' | 'Selesai';

// TS: Type alias + Union type untuk opsi filter daftar tugas
export type FilterType = 'Semua' | TaskStatus;

// TS: Interface untuk mendefinisikan struktur data objek Task secara ketat
export interface Task {
  id: string; // TS: Primitive type (string)
  judul: string; // TS: Primitive type (string)
  matkul: string; // TS: Primitive type (string)
  deadline: string; // TS: Primitive type (string, format YYYY-MM-DD)
  deskripsi?: string; // TS: Optional property (string | undefined)
  status: TaskStatus;
  createdAt: number; // TS: Primitive type (number, timestamp milidetik)
}

// TS: Interface untuk payload input form saat menambah/mengedit tugas
export interface TaskFormData {
  judul: string;
  matkul: string;
  deadline: string;
  deskripsi: string;
}

// TS: Interface untuk ringkasan statistik jumlah tugas
export interface TaskSummary {
  total: number; // TS: Primitive type (number)
  belumSelesai: number;
  selesai: number;
}

// TS: Array<string> (penulisan generik) untuk daftar saran mata kuliah semester 5
export const DAFTAR_MATKUL: Array<string> = [
  'Pengembangan Aplikasi Web',
  'Rekayasa Perangkat Lunak',
  'Basis Data Lanjut',
  'Kecerdasan Buatan',
  'Jaringan Komputer',
  'Interaksi Manusia dan Komputer',
  'Sistem Operasi',
];
