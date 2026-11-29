# Manajer Tugas Kuliah

Aplikasi web **Manajer Tugas Kuliah** berbasis **Vite** dan **TypeScript** (`vanilla-ts`, tanpa framework) untuk membantu mahasiswa mencatat, mengelola, dan memantau progres tugas perkuliahan secara rapi dan responsif.

- **Repositori GitHub**: [https://github.com/sausansyakiraa/tugas-kuliah-vite](https://github.com/sausansyakiraa/tugas-kuliah-vite)
- **Demo Online (Vercel)**: [https://tugas-kuliah-vite.vercel.app](https://tugas-kuliah-vite.vercel.app)
- **Dibuat oleh**: Sausan Syakira R (NIM: 1247050055)

## Fitur Utama

- **Tambah Tugas Baru**: Formulir input judul (wajib dengan validasi), pilihan mata kuliah (`datalist`), tenggat waktu (*deadline*), dan deskripsi singkat.
- **Edit & Hapus Tugas**: Mode edit langsung pada formulir serta penghapusan tugas dengan dialog konfirmasi.
- **Toggle Status & Badge Warna**: Ubah status antara *Belum Selesai* dan *Selesai* dengan indikator badge warna berbeda serta penanda *overdue*.
- **Filter & Ringkasan Statistik**: Filter daftar berdasarkan *Semua*, *Belum Selesai*, atau *Selesai* beserta kartu ringkasan jumlah tugas.
- **Empty State & Penyimpanan Lokal**: Tampilan kosong yang informatif dan persistensi data otomatis di `localStorage`.
- **Tema Lilac & Soft Pink (Light/Dark Mode)**: Seluruh warna, tipografi, radius, dan bayangan dikelola melalui CSS Custom Properties di `:root`, mendukung `prefers-reduced-motion` dan responsif mobile-first (`640px`, `1024px`).
- **Halaman Tentang Proyek**: Dokumentasi ringkas di dalam aplikasi mengenai Git & GitHub, npm/SemVer, TypeScript, Vite (compiler/transpiler/bundler), dan Environment Variables.

## Tech Stack

- **Build Tool & Dev Server**: Vite (`^8.4.0`)
- **Bahasa**: TypeScript (`^7.0.2`, `strict: true`)
- **Runtime Dependency**: `nanoid` (`^6.0.2`) untuk pembuatan ID unik tugas
- **Styling**: CSS Murni dengan CSS Custom Properties (`:root`)

## Cara Menjalankan di Lokal

1. **Install dependensi**:
   ```bash
   npm install
   ```
2. **Salin file konfigurasi environment**:
   ```bash
   cp .env.example .env
   ```
   *(Di Windows PowerShell: `Copy-Item .env.example .env`)*
3. **Jalankan server pengembangan (HMR)**:
   ```bash
   npm run dev
   ```
4. **Cek tipe TypeScript & build produksi**:
   ```bash
   npm run typecheck
   npm run build
   npm run preview
   ```

## Struktur Folder

```text
tugas-kuliah-vite/
├── .env.example          # Templat variabel environment non-rahasia
├── .gitignore            # Pengecualian node_modules, dist, .env, dll.
├── index.html            # Kerangka HTML utama aplikasi
├── package.json          # Metadata, scripts, dependencies & devDependencies
├── tsconfig.json         # Konfigurasi TypeScript (strict: true)
├── README.md             # Dokumentasi proyek
└── src/
    ├── docs.ts           # Konten dokumentasi "Tentang Proyek"
    ├── env.ts            # Pembacaan aman import.meta.env.VITE_*
    ├── main.ts           # Titik masuk & orkestrasi state aplikasi
    ├── polish.css        # Penyempurnaan tata letak responsif & tema
    ├── storage.ts        # Helper generics localStorage
    ├── style.css         # Design tokens (:root) dan styling utama
    ├── types.ts          # Definisi tipe, interface, union, dan daftar matkul
    ├── ui.ts             # Komponen DOM form, daftar tugas, filter, ringkasan
    ├── utils.ts          # Helper generics filter & format tanggal
    └── vite-env.d.ts     # Deklarasi tipe Vite Environment Variables
```
