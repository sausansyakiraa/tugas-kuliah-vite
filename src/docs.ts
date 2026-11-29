interface DocCardData {
  id: string;
  badge: string;
  title: string;
  summary: string;
  points: Array<{ label: string; detail: string }>;
  codeTitle?: string;
  codeSnippet?: string;
}

const DOC_TOPICS: DocCardData[] = [
  {
    id: 'git-github',
    badge: '01 · Kolaborasi',
    title: 'Git & GitHub',
    summary:
      'Sistem kontrol versi untuk melacak perubahan kode secara bertahap dan berkolaborasi lewat repositori remote.',
    points: [
      {
        label: 'Commit',
        detail:
          'Menyimpan snapshot perubahan kode secara lokal dengan pesan konvensional (feat:, fix:, chore:, style:, docs:).',
      },
      {
        label: 'Branch',
        detail:
          'Jalur kerja terpisah (seperti feature/crud-tugas, feature/ui-styling, docs/penjelasan-teknologi) agar branch main tetap stabil.',
      },
      {
        label: 'Merge & Conflict',
        detail:
          'Menggabungkan perubahan antar branch; conflict terjadi saat baris yang sama diubah berbeda di dua branch (ditandai <<<<<<<, =======, >>>>>>>) dan diselesaikan manual.',
      },
      {
        label: 'Push, Pull & Pull Request (PR)',
        detail:
          'Push mengunggah commit lokal ke GitHub, pull (fetch + merge) menarik pembaruan dari GitHub, dan PR meninjau serta menggabungkan branch fitur ke main.',
      },
      {
        label: '.gitignore',
        detail:
          'Daftar file/folder yang dikecualikan dari Git (seperti node_modules/, dist/, dan .env) agar repositori tetap ringan dan aman.',
      },
    ],
  },
  {
    id: 'npm-semver',
    badge: '02 · Package Manager',
    title: 'npm & Semantic Versioning',
    summary:
      'Node Package Manager mengelola dependensi proyek dan skrip otomatisasi melalui package.json.',
    points: [
      {
        label: 'package.json & scripts',
        detail:
          'Menyimpan metadata proyek dan perintah kerja: dev (server pengembangan), typecheck (cek tipe TS), build (kompilasi produksi), dan preview.',
      },
      {
        label: 'dependencies vs devDependencies',
        detail:
          'dependencies (nanoid ^6.0.2) ikut dibundel ke aplikasi runtime, sedangkan devDependencies (typescript ^7.0.2, vite ^8.4.0) hanya dipakai saat pengembangan dan build.',
      },
      {
        label: 'SemVer (MAJOR.MINOR.PATCH)',
        detail:
          'MAJOR untuk perubahan tidak kompatibel, MINOR untuk fitur baru yang kompatibel, PATCH untuk perbaikan bug. Tanda ^ mengizinkan pembaruan MINOR & PATCH, sedangkan ~ hanya mengizinkan PATCH.',
      },
    ],
  },
  {
    id: 'typescript',
    badge: '03 · Static Typing',
    title: 'TypeScript (Strict Mode)',
    summary:
      'Menambahkan sistem tipe statis di atas JavaScript untuk menangkap kesalahan sebelum kode dijalankan di browser.',
    points: [
      {
        label: 'Primitive & Array',
        detail:
          'string, number, boolean untuk properti dasar serta Task[] dan Array<string> untuk daftar tugas dan mata kuliah.',
      },
      {
        label: 'Interface & Type Alias (Union)',
        detail:
          'interface Task mendefinisikan struktur objek tugas, sedangkan TaskStatus dan FilterType membatasi nilai status yang valid.',
      },
      {
        label: 'Generics',
        detail:
          'loadFromStorage<T>, saveToStorage<T>, dan filterBy<T> menjaga keamanan tipe untuk berbagai jenis data.',
      },
    ],
    codeTitle: 'Cuplikan Nyata dari src/types.ts & src/storage.ts',
    codeSnippet: `export type TaskStatus = 'Belum Selesai' | 'Selesai';
export interface Task {
  id: string;
  judul: string;
  status: TaskStatus;
  createdAt: number;
}
export function loadFromStorage<T>(key: string, fallback: T): T {
  const raw = window.localStorage.getItem(key);
  return raw === null ? fallback : (JSON.parse(raw) as T);
}`,
  },
  {
    id: 'vite-pipeline',
    badge: '04 · Build Tool',
    title: 'Vite, Compiler, Transpiler & Bundler',
    summary:
      'Alur transformasi kode modern dari TypeScript hingga siap dijalankan secara cepat oleh browser.',
    points: [
      {
        label: 'Vite Dev Server (HMR & ES Modules)',
        detail:
          'Menyajikan modul langsung lewat native ESM dengan Hot Module Replacement (HMR) sehingga perubahan kode langsung tampil tanpa reload penuh.',
      },
      {
        label: 'Compiler (tsc)',
        detail:
          'Memeriksa seluruh tipe data (strict: true) lewat tsc --noEmit sebelum build produksi.',
      },
      {
        label: 'Transpiler (esbuild)',
        detail:
          'Mengubah sintaks TypeScript menjadi JavaScript murni secara super cepat saat mode dev.',
      },
      {
        label: 'Bundler (Rollup via npm run build) & Preview',
        detail:
          'Menggabungkan dan meminifikasi aset ke folder dist/, yang bisa diuji lokal menggunakan npm run preview. Alurnya: TS → JS → Bundle → Browser.',
      },
    ],
  },
  {
    id: 'env-vars',
    badge: '05 · Konfigurasi',
    title: 'Environment Variables',
    summary:
      'Memisahkan konfigurasi lingkungan dari kode sumber dengan tetap menjaga keamanan data sensitif.',
    points: [
      {
        label: '.env vs .env.example',
        detail:
          '.env menyimpan nilai konfigurasi lokal (diabaikan .gitignore dan tidak di-upload ke GitHub), sedangkan .env.example menjadi templat resmi yang di-commit.',
      },
      {
        label: 'import.meta.env & Prefiks VITE_',
        detail:
          'Vite hanya mengekspos variabel berawalan VITE_ (seperti VITE_APP_NAME dan VITE_APP_VERSION) ke kode frontend lewat import.meta.env.',
      },
      {
        label: 'Larangan Menyimpan Secret',
        detail:
          'Karena variabel VITE_* ikut masuk ke bundle JavaScript browser dan bisa dilihat siapa saja, dilarang keras menaruh password, token, atau API key rahasia di dalamnya.',
      },
    ],
  },
];

export function createDocsSection(): HTMLElement {
  const section = document.createElement('section');
  section.id = 'penjelasan';
  section.className = 'docs-section';
  section.setAttribute('aria-labelledby', 'docs-heading');

  const intro = document.createElement('div');
  intro.className = 'card docs-intro';

  const heading = document.createElement('h2');
  heading.id = 'docs-heading';
  heading.className = 'card__title';
  heading.textContent = 'Tentang Proyek & Teknologi yang Digunakan';

  const desc = document.createElement('p');
  desc.className = 'card__desc';
  desc.textContent =
    'Ringkasan arsitektur, alur kerja Git, manajemen paket npm, TypeScript, Vite, dan konfigurasi environment pada aplikasi Manajer Tugas Kuliah.';

  intro.append(heading, desc);

  const grid = document.createElement('div');
  grid.className = 'docs-grid';

  for (const topic of DOC_TOPICS) {
    const card = document.createElement('article');
    card.className = 'card doc-card';
    card.id = `doc-${topic.id}`;

    const badge = document.createElement('span');
    badge.className = 'doc-card__badge';
    badge.textContent = topic.badge;

    const title = document.createElement('h3');
    title.className = 'doc-card__title';
    title.textContent = topic.title;

    const summary = document.createElement('p');
    summary.className = 'doc-card__summary';
    summary.textContent = topic.summary;

    const list = document.createElement('ul');
    list.className = 'doc-card__list';

    for (const point of topic.points) {
      const li = document.createElement('li');
      const strong = document.createElement('strong');
      strong.textContent = `${point.label}: `;
      const span = document.createElement('span');
      span.textContent = point.detail;
      li.append(strong, span);
      list.append(li);
    }

    card.append(badge, title, summary, list);

    if (topic.codeSnippet) {
      const codeWrap = document.createElement('div');
      codeWrap.className = 'doc-code';

      if (topic.codeTitle) {
        const codeCaption = document.createElement('p');
        codeCaption.className = 'doc-code__title';
        codeCaption.textContent = topic.codeTitle;
        codeWrap.append(codeCaption);
      }

      const pre = document.createElement('pre');
      const code = document.createElement('code');
      code.textContent = topic.codeSnippet;
      pre.append(code);
      codeWrap.append(pre);
      card.append(codeWrap);
    }

    grid.append(card);
  }

  section.append(intro, grid);
  return section;
}
