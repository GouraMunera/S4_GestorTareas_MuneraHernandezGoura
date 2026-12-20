import { exampleTasks } from './demo.js';
import { validateTask } from './tasks.js';

export const STORAGE_KEY = 'gestor-tareas-goura-v1';

export function loadTasks(storage) {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (raw === null) return { tasks: exampleTasks(), warning: '', demo: true };
    const data = JSON.parse(raw);
    if (data?.version !== 1 || !Array.isArray(data.tasks)) throw new Error('Formato inválido');
    const ids = new Set();
    for (const task of data.tasks) {
      if (!task || typeof task.id !== 'string' || !task.id || ids.has(task.id) ||
          typeof task.createdAt !== 'string' || !Number.isFinite(Date.parse(task.createdAt)) ||
          typeof task.title !== 'string' || typeof task.description !== 'string' ||
          typeof task.due !== 'string' || Object.keys(validateTask(task).errors).length) {
        throw new Error('Registro inválido');
      }
      ids.add(task.id);
    }
    return { tasks: data.tasks, warning: '', demo: false };
  } catch {
    return { tasks: [], warning: 'No se pudieron recuperar las tareas guardadas. Los datos anteriores no se reemplazarán hasta que hagas un cambio.', demo: false };
  }
}

export function saveTasks(storage, tasks) {
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, tasks }));
    return true;
  } catch { return false; }
}
