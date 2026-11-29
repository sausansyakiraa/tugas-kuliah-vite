import type { FilterType, Task, TaskSummary } from './types';

// TS: Generics sederhana untuk menyaring array bertipe T berdasarkan fungsi predikat
export function filterBy<T>(items: T[], predicate: (item: T) => boolean): T[] {
  return items.filter(predicate);
}

// TS: Array type (Task[]) untuk memfilter tugas sesuai tab aktif
export function filterTasks(tasks: Task[], activeFilter: FilterType): Task[] {
  if (activeFilter === 'Semua') {
    return tasks;
  }
  return filterBy<Task>(tasks, (task) => task.status === activeFilter);
}

// TS: Menghitung ringkasan jumlah tugas dengan tipe kembalian TaskSummary
export function calculateSummary(tasks: Task[]): TaskSummary {
  const total: number = tasks.length;
  const selesai: number = filterBy<Task>(
    tasks,
    (task) => task.status === 'Selesai'
  ).length;
  const belumSelesai: number = total - selesai;

  return { total, belumSelesai, selesai };
}

// Format tanggal YYYY-MM-DD menjadi format Indonesia yang mudah dibaca
export function formatDeadline(deadline: string): string {
  if (!deadline.trim()) {
    return 'Tanpa tenggat';
  }
  const date = new Date(`${deadline}T00:00:00`);
  if (Number.isNaN(date.getTime())) {
    return deadline;
  }
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

// Cek apakah deadline sudah lewat untuk tugas yang belum selesai
export function isOverdue(task: Task): boolean {
  if (task.status === 'Selesai' || !task.deadline.trim()) {
    return false;
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(`${task.deadline}T00:00:00`);
  return !Number.isNaN(due.getTime()) && due.getTime() < today.getTime();
}
