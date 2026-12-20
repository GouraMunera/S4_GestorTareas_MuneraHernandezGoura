import { todayKey } from './tasks.js';

export function exampleTasks(date = new Date()) {
  const due = offset => {
    const day = new Date(date);
    day.setDate(day.getDate() + offset);
    return todayKey(day);
  };
  const rows = [
    ['Revisar apuntes de JavaScript', 'Repasar los componentes y el manejo del estado.', 'high', 'progress', 1],
    ['Entregar práctica de programación', 'Comprobar el código antes de subirlo.', 'high', 'pending', 3],
    ['Organizar archivos del curso', '', 'normal', 'pending', null],
    ['Preparar exposición', 'Anotar los puntos principales.', 'normal', 'pending', 5],
    ['Leer material de la semana', '', 'low', 'done', -1],
    ['Revisar calendario académico', '', 'normal', 'pending', -2],
  ];
  return rows.map(([title,description,priority,status,offset],index) => ({
    id: 'example-' + index, title, description, priority, status,
    due: offset === null ? '' : due(offset),
    createdAt: new Date(date.getTime() - index * 60000).toISOString(),
  }));
}
