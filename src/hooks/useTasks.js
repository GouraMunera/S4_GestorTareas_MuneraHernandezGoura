import { useState, useEffect } from 'react';
import { loadTasks, saveTasks } from '../domain/storage.js';

export function useTasks() {
  const [initial] = useState(() => {
    try { return loadTasks(window.localStorage); }
    catch { return { tasks: [], warning: 'El almacenamiento local no está disponible.', demo: false }; }
  });
  const [tasks, setTasks] = useState(initial.tasks);
  const [saveError, setSaveError] = useState(false);

  useEffect(() => {
    if (initial.warning && tasks === initial.tasks) return;
    try { setSaveError(!saveTasks(window.localStorage, tasks)); }
    catch { setSaveError(true); }
  }, [tasks, initial]);

  return {
    tasks, setTasks, demo: initial.demo,
    warning: saveError ? 'No se pudieron guardar los cambios. Conserva esta página abierta.' :
      tasks === initial.tasks ? initial.warning : '',
  };
}
