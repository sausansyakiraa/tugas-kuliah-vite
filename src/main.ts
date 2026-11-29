import { nanoid } from 'nanoid';
import './style.css';
import './polish.css';
import { createDocsSection } from './docs';
import { env } from './env';
import { loadFromStorage, saveToStorage } from './storage';
import type { FilterType, Task, TaskFormData, TaskStatus } from './types';
import {
  createTaskFormSection,
  renderFilterBar,
  renderTaskList,
  renderTaskSummary,
} from './ui';
import { calculateSummary, filterTasks } from './utils';

const STORAGE_KEY: string = 'manajer-tugas-kuliah:tasks:v1';
const THEME_KEY: string = 'manajer-tugas-kuliah:theme';
const AUTHOR_NIM: string = '1247050055';

type ActiveTab = 'tasks' | 'docs';

const prefersReducedMotion: boolean = window.matchMedia(
  '(prefers-reduced-motion: reduce)'
).matches;

// TS: Array type (Task[]) & Union type (FilterType) untuk state aplikasi
let tasks: Task[] = loadFromStorage<Task[]>(STORAGE_KEY, []);
let activeFilter: FilterType = 'Semua';
let activeTab: ActiveTab =
  window.location.hash === '#penjelasan' ? 'docs' : 'tasks';

function applyEnvMetadata(): void {
  const versionBadge = document.querySelector<HTMLElement>('#app-version-badge');
  const footerInfo = document.querySelector<HTMLElement>('#footer-app-info');
  const footerAuthor = document.querySelector<HTMLElement>('#footer-author-info');

  if (versionBadge) {
    versionBadge.textContent = `v${env.appVersion}`;
  }
  if (footerInfo) {
    footerInfo.textContent = `${env.appName} · v${env.appVersion}`;
  }
  if (footerAuthor) {
    footerAuthor.textContent = `Dibuat oleh ${env.appAuthor} (NIM: ${AUTHOR_NIM})`;
  }
}

function setupThemeToggle(): void {
  const toggleBtn = document.querySelector<HTMLButtonElement>('#theme-toggle');
  if (!toggleBtn) return;

  const root = document.documentElement;
  const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

  const applyTheme = (theme: string): void => {
    const isDark: boolean = theme === 'dark'; // TS: Primitive type (boolean)
    if (isDark) {
      root.setAttribute('data-theme', 'dark');
    } else {
      root.removeAttribute('data-theme');
    }
    toggleBtn.setAttribute('aria-pressed', String(isDark));
    toggleBtn.setAttribute(
      'aria-label',
      isDark ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'
    );
  };

  const savedTheme = loadFromStorage<string | null>(THEME_KEY, null);
  const initialTheme: string =
    savedTheme ?? (mediaQuery.matches ? 'dark' : 'light');
  applyTheme(initialTheme);

  toggleBtn.addEventListener('click', () => {
    const nextTheme: string =
      root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    applyTheme(nextTheme);
    saveToStorage<string>(THEME_KEY, nextTheme);
  });

  mediaQuery.addEventListener('change', (event: MediaQueryListEvent) => {
    const manualSaved = loadFromStorage<string | null>(THEME_KEY, null);
    if (!manualSaved) {
      applyTheme(event.matches ? 'dark' : 'light');
    }
  });
}

function setupScrollEffects(): void {
  const progressBar = document.querySelector<HTMLElement>('#scroll-progress-bar');
  const navbar = document.querySelector<HTMLElement>('#navbar');
  const backToTop = document.querySelector<HTMLButtonElement>('#back-to-top');

  let ticking: boolean = false;

  const updateOnScroll = (): void => {
    const scrollY: number = window.scrollY || window.pageYOffset;
    const docHeight: number =
      document.documentElement.scrollHeight - window.innerHeight;
    const ratio: number =
      docHeight > 0 ? Math.min(Math.max(scrollY / docHeight, 0), 1) : 0;

    if (progressBar) {
      progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    }
    if (navbar) {
      navbar.classList.toggle('is-scrolled', scrollY > 12);
    }
    if (backToTop) {
      if (scrollY > 320) {
        backToTop.hidden = false;
        requestAnimationFrame(() => backToTop.classList.add('is-visible'));
      } else {
        backToTop.classList.remove('is-visible');
        window.setTimeout(() => {
          if (window.scrollY <= 320) {
            backToTop.hidden = true;
          }
        }, 250);
      }
    }

    ticking = false;
  };

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        requestAnimationFrame(updateOnScroll);
        ticking = true;
      }
    },
    { passive: true }
  );

  backToTop?.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  });

  updateOnScroll();
}

function setupButtonRipple(): void {
  if (prefersReducedMotion) return;

  document.addEventListener('click', (event: MouseEvent) => {
    const target = event.target as HTMLElement | null;
    const btn = target?.closest<HTMLElement>('.btn');
    if (!btn) return;

    const rect = btn.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const ripple = document.createElement('span');
    ripple.className = 'btn__ripple';
    ripple.style.width = `${size}px`;
    ripple.style.height = `${size}px`;
    ripple.style.left = `${event.clientX - rect.left - size / 2}px`;
    ripple.style.top = `${event.clientY - rect.top - size / 2}px`;

    btn.append(ripple);
    ripple.addEventListener('animationend', () => ripple.remove());
  });
}

function initApp(): void {
  applyEnvMetadata();
  setupThemeToggle();
  setupScrollEffects();
  setupButtonRipple();

  const appRoot = document.querySelector<HTMLDivElement>('#app');
  if (!appRoot) {
    return;
  }

  const workspace = document.createElement('div');
  workspace.className = 'workspace-grid';

  const listCard = document.createElement('section');
  listCard.className = 'card';
  listCard.setAttribute('aria-labelledby', 'list-heading');

  const listHeader = document.createElement('div');
  listHeader.className = 'card__header';
  const listHeading = document.createElement('h2');
  listHeading.id = 'list-heading';
  listHeading.className = 'card__title';
  listHeading.textContent = 'Daftar Tugas';
  listHeader.append(listHeading);

  const summaryContainer = document.createElement('div');
  summaryContainer.className = 'summary-grid';
  summaryContainer.setAttribute('aria-live', 'polite');

  const filterContainer = document.createElement('div');
  filterContainer.className = 'filter-bar';
  filterContainer.setAttribute('role', 'group');
  filterContainer.setAttribute('aria-label', 'Filter status tugas');

  const listContainer = document.createElement('div');
  listCard.append(listHeader, summaryContainer, filterContainer, listContainer);

  const formController = createTaskFormSection({
    onSubmitTask: (data: TaskFormData, editingId: string | null) => {
      if (editingId) {
        tasks = tasks.map((task) =>
          task.id === editingId
            ? {
                ...task,
                judul: data.judul,
                matkul: data.matkul,
                deadline: data.deadline,
                deskripsi: data.deskripsi || undefined,
              }
            : task
        );
      } else {
        const newTask: Task = {
          id: nanoid(),
          judul: data.judul,
          matkul: data.matkul,
          deadline: data.deadline,
          deskripsi: data.deskripsi || undefined,
          status: 'Belum Selesai',
          createdAt: Date.now(),
        };
        tasks = [newTask, ...tasks];
      }
      saveToStorage<Task[]>(STORAGE_KEY, tasks);
      syncUI();
    },
    onCancelEdit: () => {
      // Form sudah di-reset oleh controller
    },
  });

  workspace.append(formController.section, listCard);
  const docsSection = createDocsSection();

  // Navigasi Header & Mobile Drawer (menyamai profil/js/main.js)
  const nav = document.querySelector<HTMLElement>('#primary-nav');
  const navToggle = document.querySelector<HTMLButtonElement>('#nav-toggle');
  const navLinks = document.querySelectorAll<HTMLAnchorElement>(
    '.navbar__nav [data-tab-link]'
  );
  const allTabLinks = document.querySelectorAll<HTMLAnchorElement>('[data-tab-link]');

  const closeMenu = (): void => {
    if (!nav || !navToggle) return;
    nav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Buka menu navigasi');
  };

  if (nav && navToggle) {
    navToggle.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('is-open');
      navToggle.setAttribute('aria-expanded', String(isOpen));
      navToggle.setAttribute(
        'aria-label',
        isOpen ? 'Tutup menu navigasi' : 'Buka menu navigasi'
      );
    });

    document.addEventListener('keydown', (event: KeyboardEvent) => {
      if (event.key === 'Escape' && nav.classList.contains('is-open')) {
        closeMenu();
        navToggle.focus();
      }
    });

    document.addEventListener('click', (event: MouseEvent) => {
      const target = event.target as Node | null;
      if (
        nav.classList.contains('is-open') &&
        target &&
        !nav.contains(target) &&
        !navToggle.contains(target)
      ) {
        closeMenu();
      }
    });
  }

  const syncTabs = (scrollToTop: boolean = false): void => {
    const isDocs: boolean = activeTab === 'docs';

    navLinks.forEach((link) => {
      const targetTab = link.getAttribute('data-tab-link');
      const isActive = targetTab === activeTab;
      link.classList.toggle('is-active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });

    workspace.hidden = isDocs;
    docsSection.hidden = !isDocs;

    if (scrollToTop) {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    }
  };

  allTabLinks.forEach((link) => {
    link.addEventListener('click', (event: MouseEvent) => {
      event.preventDefault();
      const target = link.getAttribute('data-tab-link');
      activeTab = target === 'docs' ? 'docs' : 'tasks';
      history.replaceState(
        null,
        '',
        activeTab === 'docs' ? '#penjelasan' : window.location.pathname
      );
      closeMenu();
      syncTabs(true);
    });
  });

  window.addEventListener('hashchange', () => {
    activeTab = window.location.hash === '#penjelasan' ? 'docs' : 'tasks';
    syncTabs(false);
  });

  const syncUI = (): void => {
    const summary = calculateSummary(tasks);
    renderTaskSummary(summaryContainer, summary);

    renderFilterBar(filterContainer, activeFilter, (nextFilter: FilterType) => {
      activeFilter = nextFilter;
      syncUI();
    });

    const visibleTasks: Task[] = filterTasks(tasks, activeFilter);
    const emptyMessage =
      tasks.length === 0
        ? undefined
        : {
            title: `Tidak ada tugas "${activeFilter}"`,
            desc: 'Coba pilih filter lain atau tambahkan tugas kuliah baru.',
          };

    renderTaskList(
      listContainer,
      visibleTasks,
      {
        onToggleStatus: (id: string) => {
          tasks = tasks.map((task) => {
            if (task.id !== id) return task;
            const nextStatus: TaskStatus =
              task.status === 'Selesai' ? 'Belum Selesai' : 'Selesai';
            return { ...task, status: nextStatus };
          });
          saveToStorage<Task[]>(STORAGE_KEY, tasks);
          syncUI();
        },
        onEditTask: (task: Task) => {
          formController.startEdit(task);
          formController.section.scrollIntoView({
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
            block: 'start',
          });
        },
        onDeleteTask: (id: string) => {
          const target = tasks.find((task) => task.id === id);
          if (!target) return;
          const confirmed: boolean = window.confirm(
            `Hapus tugas "${target.judul}"? Tindakan ini tidak bisa dibatalkan.`
          );
          if (!confirmed) return;
          tasks = tasks.filter((task) => task.id !== id);
          saveToStorage<Task[]>(STORAGE_KEY, tasks);
          syncUI();
        },
      },
      emptyMessage
    );
  };

  appRoot.replaceChildren(workspace, docsSection);
  syncTabs(false);
  syncUI();
}

initApp();
