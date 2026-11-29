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
  const savedTheme: string = loadFromStorage<string>(THEME_KEY, 'light');

  const applyTheme = (theme: string): void => {
    const isDark: boolean = theme === 'dark'; // TS: Primitive type (boolean)
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    if (toggleBtn) {
      toggleBtn.textContent = isDark ? 'Mode Terang' : 'Mode Gelap';
      toggleBtn.setAttribute('aria-pressed', String(isDark));
    }
  };

  applyTheme(savedTheme);

  toggleBtn?.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    saveToStorage<string>(THEME_KEY, next);
    applyTheme(next);
  });
}

function initApp(): void {
  applyEnvMetadata();
  setupThemeToggle();

  const appRoot = document.querySelector<HTMLDivElement>('#app');
  if (!appRoot) {
    return;
  }

  // Navigasi tab tanpa router (#penjelasan / Daftar Tugas)
  const navTabs = document.createElement('nav');
  navTabs.className = 'page-tabs';
  navTabs.setAttribute('aria-label', 'Navigasi tampilan aplikasi');

  const tasksTabBtn = document.createElement('button');
  tasksTabBtn.type = 'button';
  tasksTabBtn.className = 'page-tab';
  tasksTabBtn.textContent = 'Daftar Tugas';

  const docsTabBtn = document.createElement('button');
  docsTabBtn.type = 'button';
  docsTabBtn.className = 'page-tab';
  docsTabBtn.textContent = 'Tentang Proyek';

  navTabs.append(tasksTabBtn, docsTabBtn);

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

  const syncTabs = (): void => {
    const isDocs = activeTab === 'docs';
    tasksTabBtn.className = isDocs ? 'page-tab' : 'page-tab page-tab--active';
    tasksTabBtn.setAttribute('aria-pressed', String(!isDocs));

    docsTabBtn.className = isDocs ? 'page-tab page-tab--active' : 'page-tab';
    docsTabBtn.setAttribute('aria-pressed', String(isDocs));

    workspace.hidden = isDocs;
    docsSection.hidden = !isDocs;
  };

  tasksTabBtn.addEventListener('click', () => {
    activeTab = 'tasks';
    if (window.location.hash === '#penjelasan') {
      history.replaceState(null, '', window.location.pathname);
    }
    syncTabs();
  });

  docsTabBtn.addEventListener('click', () => {
    activeTab = 'docs';
    history.replaceState(null, '', '#penjelasan');
    syncTabs();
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
          formController.section.scrollIntoView({ behavior: 'smooth', block: 'start' });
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

  appRoot.replaceChildren(navTabs, workspace, docsSection);
  syncTabs();
  syncUI();
}

initApp();
