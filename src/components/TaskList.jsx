import { memo } from 'react';
import { formatDue, isOverdue, PRIORITIES, STATUSES } from '../domain/tasks.js';

const TaskItem = memo(function TaskItem({ task, today, onEdit, onToggle, onDelete }) {
  return <li className={'task '+(task.status==='done'?'completed':'')} data-task-row>
    <input className="task-check" type="checkbox" checked={task.status==='done'}
      aria-label={(task.status==='done'?'Reabrir: ':'Completar: ')+task.title} onChange={()=>onToggle(task.id)}/>
    <div className="task-body">
      <h3>{task.title}</h3>
      {task.description && <p className="description">{task.description}</p>}
      <div className="metadata">
        <span className={'priority '+task.priority}>Prioridad {PRIORITIES[task.priority].toLowerCase()}</span>
        <span className={'state '+task.status}>{STATUSES[task.status]}</span>
        <span className={isOverdue(task,today)?'overdue':'deadline'}>{task.due ? (isOverdue(task,today)?'Vencida: ':'Fecha: ')+formatDue(task.due) : 'Sin fecha'}</span>
      </div>
    </div>
    <div className="task-actions">
      <button className="text-action" aria-label={'Editar: '+task.title} onClick={()=>onEdit(task)}>Editar</button>
      <button className="text-action delete" aria-label={'Eliminar: '+task.title} onClick={()=>onDelete(task)}>Eliminar</button>
    </div>
  </li>;
});

export default function TaskList({ tasks, today, onEdit, onToggle, onDelete }) {
  if (!tasks.length) return <div className="empty"><h3>No hay tareas para mostrar</h3><p>Crea una tarea o cambia los filtros.</p></div>;
  return <ul className="task-list" aria-label="Lista de tareas">
    {tasks.map(task=><TaskItem key={task.id} task={task} today={today} onEdit={onEdit} onToggle={onToggle} onDelete={onDelete}/>)}
  </ul>;
}
