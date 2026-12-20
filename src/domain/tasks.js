// Reglas del gestor, independientes de React y del navegador.
export const STATUSES = { pending: 'Pendiente', progress: 'En curso', done: 'Completada' };
export const PRIORITIES = { high: 'Alta', normal: 'Normal', low: 'Baja' };
export const EMPTY_TASK = { title: '', description: '', priority: 'normal', status: 'pending', due: '' };
const priorityRank = { high: 0, normal: 1, low: 2 };
const dateFormatter = new Intl.DateTimeFormat('es-CR', { day: 'numeric', month: 'short', year: 'numeric' });

export function isDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00Z');
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function todayKey(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth()+1).padStart(2,'0'), String(date.getDate()).padStart(2,'0')].join('-');
}

export function formatDue(value) {
  if (!value) return 'Sin fecha';
  return dateFormatter.format(new Date(value + 'T12:00:00'));
}

export function validateTask(input) {
  const title = String(input.title ?? '').trim();
  const description = String(input.description ?? '').trim();
  const due = String(input.due ?? '');
  const { priority, status } = input;
  const errors = {};
  if (!title || title.length > 80) errors.title = 'Escribe un título de 1 a 80 caracteres.';
  if (description.length > 300) errors.description = 'La descripción no puede superar 300 caracteres.';
  if (!Object.hasOwn(PRIORITIES, priority)) errors.priority = 'Selecciona una prioridad válida.';
  if (!Object.hasOwn(STATUSES, status)) errors.status = 'Selecciona un estado válido.';
  if (due && !isDate(due)) errors.due = 'Indica una fecha válida.';
  return { errors, task: { title, description, priority, status, due } };
}

export const isOverdue = (task, today) => !!task.due && task.due < today && task.status !== 'done';

export function getCounts(tasks, today) {
  return tasks.reduce((counts, task) => {
    counts.all++;
    counts[task.status]++;
    if (isOverdue(task, today)) counts.overdue++;
    return counts;
  }, { all: 0, pending: 0, progress: 0, done: 0, overdue: 0 });
}

function normalize(text) {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

export function queryTasks(tasks, filters, today) {
  const term = normalize(filters.query.trim());
  const matches = tasks.filter(task => {
    const statusMatches = filters.status === 'all' ||
      (filters.status === 'overdue' ? isOverdue(task, today) : task.status === filters.status);
    return statusMatches &&
      (filters.priority === 'all' || task.priority === filters.priority) &&
      (!term || normalize(task.title + ' ' + task.description).includes(term));
  });
  if (filters.sort === 'date') return matches.sort((a,b) => (a.due || '9999-12-31').localeCompare(b.due || '9999-12-31'));
  if (filters.sort === 'priority') return matches.sort((a,b) => priorityRank[a.priority] - priorityRank[b.priority]);
  return matches.sort((a,b) => b.createdAt.localeCompare(a.createdAt));
}

export function addTask(tasks, task, id, createdAt) {
  return [{ ...task, id, createdAt }, ...tasks];
}

export function updateTask(tasks, id, values) {
  return tasks.map(task => task.id === id ? { ...task, ...values, id: task.id, createdAt: task.createdAt } : task);
}

export const deleteTask = (tasks, id) => tasks.filter(task => task.id !== id);

export function toggleTask(tasks, id) {
  return tasks.map(task => task.id === id ? { ...task, status: task.status === 'done' ? 'pending' : 'done' } : task);
}
