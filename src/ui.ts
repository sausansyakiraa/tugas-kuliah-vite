import { DAFTAR_MATKUL, type Task, type TaskFormData } from './types';
import { formatDeadline, isOverdue } from './utils';

export interface RenderAppCallbacks {
  onSubmitTask: (data: TaskFormData) => void;
}

export function createTaskFormSection(
  callbacks: RenderAppCallbacks
): {
  section: HTMLElement;
  resetForm: () => void;
} {
  const section = document.createElement('section');
  section.className = 'card card--form';
  section.setAttribute('aria-labelledby', 'form-heading');

  const header = document.createElement('div');
  header.className = 'card__header';

  const heading = document.createElement('h2');
  heading.id = 'form-heading';
  heading.className = 'card__title';
  heading.textContent = 'Tambah Tugas Baru';

  const desc = document.createElement('p');
  desc.className = 'card__desc';
  desc.textContent = 'Catat tugas kuliah beserta mata kuliah dan tenggat waktunya.';

  header.append(heading, desc);

  const form = document.createElement('form');
  form.className = 'task-form';
  form.noValidate = true;

  // Input Judul (Wajib)
  const judulGroup = document.createElement('div');
  judulGroup.className = 'form-group';
  const judulLabel = document.createElement('label');
  judulLabel.className = 'form-label';
  judulLabel.htmlFor = 'task-judul';
  judulLabel.textContent = 'Judul Tugas ';
  const reqMark = document.createElement('span');
  reqMark.className = 'form-required';
  reqMark.textContent = '*';
  judulLabel.append(reqMark);

  const judulInput = document.createElement('input');
  judulInput.id = 'task-judul';
  judulInput.name = 'judul';
  judulInput.type = 'text';
  judulInput.className = 'form-input';
  judulInput.placeholder = 'Contoh: Implementasi CRUD TypeScript';
  judulInput.required = true;

  const judulError = document.createElement('p');
  judulError.id = 'task-judul-error';
  judulError.className = 'form-error';
  judulError.setAttribute('role', 'alert');

  judulGroup.append(judulLabel, judulInput, judulError);

  // Input Mata Kuliah + datalist dari Array<string>
  const matkulGroup = document.createElement('div');
  matkulGroup.className = 'form-group';
  const matkulLabel = document.createElement('label');
  matkulLabel.className = 'form-label';
  matkulLabel.htmlFor = 'task-matkul';
  matkulLabel.textContent = 'Mata Kuliah';

  const matkulInput = document.createElement('input');
  matkulInput.id = 'task-matkul';
  matkulInput.name = 'matkul';
  matkulInput.type = 'text';
  matkulInput.className = 'form-input';
  matkulInput.placeholder = 'Contoh: Pengembangan Aplikasi Web';
  matkulInput.setAttribute('list', 'daftar-matkul-list');

  const datalist = document.createElement('datalist');
  datalist.id = 'daftar-matkul-list';
  for (const mk of DAFTAR_MATKUL) {
    const option = document.createElement('option');
    option.value = mk;
    datalist.append(option);
  }

  matkulGroup.append(matkulLabel, matkulInput, datalist);

  // Input Deadline
  const deadlineGroup = document.createElement('div');
  deadlineGroup.className = 'form-group';
  const deadlineLabel = document.createElement('label');
  deadlineLabel.className = 'form-label';
  deadlineLabel.htmlFor = 'task-deadline';
  deadlineLabel.textContent = 'Tenggat Waktu (Deadline)';

  const deadlineInput = document.createElement('input');
  deadlineInput.id = 'task-deadline';
  deadlineInput.name = 'deadline';
  deadlineInput.type = 'date';
  deadlineInput.className = 'form-input';

  deadlineGroup.append(deadlineLabel, deadlineInput);

  // Input Deskripsi
  const descGroup = document.createElement('div');
  descGroup.className = 'form-group';
  const descLabel = document.createElement('label');
  descLabel.className = 'form-label';
  descLabel.htmlFor = 'task-deskripsi';
  descLabel.textContent = 'Deskripsi Singkat (Opsional)';

  const descInput = document.createElement('textarea');
  descInput.id = 'task-deskripsi';
  descInput.name = 'deskripsi';
  descInput.className = 'form-textarea';
  descInput.placeholder = 'Catatan tambahan, ketentuan pengumpulan, atau referensi...';

  descGroup.append(descLabel, descInput);

  // Tombol Submit
  const actions = document.createElement('div');
  actions.className = 'form-actions';
  const submitBtn = document.createElement('button');
  submitBtn.type = 'submit';
  submitBtn.className = 'btn btn--primary';
  submitBtn.textContent = 'Simpan Tugas';
  actions.append(submitBtn);

  form.append(judulGroup, matkulGroup, deadlineGroup, descGroup, actions);

  const resetForm = (): void => {
    form.reset();
    judulError.textContent = '';
  };

  form.addEventListener('submit', (event: SubmitEvent) => {
    event.preventDefault();
    const judul: string = judulInput.value.trim();

    if (!judul) {
      judulError.textContent = 'Judul tugas wajib diisi.';
      judulInput.focus();
      return;
    }

    judulError.textContent = '';
    callbacks.onSubmitTask({
      judul,
      matkul: matkulInput.value.trim() || 'Umum',
      deadline: deadlineInput.value,
      deskripsi: descInput.value.trim(),
    });
    resetForm();
  });

  section.append(header, form);
  return { section, resetForm };
}

export function renderTaskList(container: HTMLElement, tasks: Task[]): void {
  container.replaceChildren();

  if (tasks.length === 0) {
    const empty = document.createElement('div');
    empty.className = 'empty-state';

    const title = document.createElement('h3');
    title.className = 'empty-state__title';
    title.textContent = 'Belum ada tugas kuliah';

    const desc = document.createElement('p');
    desc.className = 'empty-state__desc';
    desc.textContent =
      'Tambahkan tugas pertamamu melalui formulir agar semua deadline terpantau rapi.';

    empty.append(title, desc);
    container.append(empty);
    return;
  }

  const list = document.createElement('ul');
  list.className = 'task-list';
  list.setAttribute('aria-label', 'Daftar tugas kuliah');

  for (const task of tasks) {
    const item = document.createElement('li');
    item.className =
      task.status === 'Selesai' ? 'task-item task-item--done' : 'task-item';

    const top = document.createElement('div');
    top.className = 'task-item__top';

    const title = document.createElement('h3');
    title.className = 'task-item__title';
    title.textContent = task.judul;

    const badge = document.createElement('span');
    badge.className =
      task.status === 'Selesai'
        ? 'status-badge status-badge--done'
        : 'status-badge status-badge--pending';
    badge.textContent = task.status;

    top.append(title, badge);

    const meta = document.createElement('div');
    meta.className = 'task-item__meta';

    const matkulChip = document.createElement('span');
    matkulChip.className = 'meta-chip';
    matkulChip.textContent = task.matkul;

    const deadlineChip = document.createElement('span');
    deadlineChip.className = isOverdue(task)
      ? 'meta-chip meta-chip--overdue'
      : 'meta-chip';
    deadlineChip.textContent = `Deadline: ${formatDeadline(task.deadline)}`;

    meta.append(matkulChip, deadlineChip);
    item.append(top, meta);

    if (task.deskripsi) {
      const desc = document.createElement('p');
      desc.className = 'task-item__desc';
      desc.textContent = task.deskripsi;
      item.append(desc);
    }

    list.append(item);
  }

  container.append(list);
}
