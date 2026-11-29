import { nanoid } from 'nanoid';
import './style.css';
import { env } from './env';
import { loadFromStorage, saveToStorage } from './storage';
import type { Task, TaskFormData } from './types';
import { createTaskFormSection, renderTaskList } from './ui';

const STORAGE_KEY: string = 'manajer-tugas-kuliah:tasks:v1';
const THEME_KEY: string = 'manajer-tugas-kuliah:theme';

// TS: Array type (Task[]) untuk menyimpan daftar tugas di memori
let tasks: Task[] = loadFromStorage<Task[]>(STORAGE_KEY, []);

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
    footerAuthor.textContent = `Dibuat oleh ${env.appAuthor}`;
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

  const listContainer = document.createElement('div');
  listCard.append(listHeader, listContainer);

  const syncList = (): void => {
    renderTaskList(listContainer, tasks);
  };

  const { section: formSection } = createTaskFormSection({
    onSubmitTask: (data: TaskFormData) => {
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
      saveToStorage<Task[]>(STORAGE_KEY, tasks);
      syncList();
    },
  });

  workspace.append(formSection, listCard);
  appRoot.replaceChildren(workspace);
  syncList();
}

initApp();
