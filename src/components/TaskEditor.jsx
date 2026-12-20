import { useEffect, useRef, useState } from 'react';
import { EMPTY_TASK, PRIORITIES, STATUSES, validateTask } from '../domain/tasks.js';

export default function TaskEditor({ task, onSave, onCancel }) {
  const [form, setForm] = useState(task || EMPTY_TASK);
  const [errors, setErrors] = useState({});
  const titleRef = useRef(null);
  useEffect(() => { titleRef.current?.focus(); }, []);
  const change = (key, value) => {
    setForm(old => ({ ...old, [key]: value }));
    setErrors(old => ({ ...old, [key]: undefined }));
  };
  function submit(event) {
    event.preventDefault();
    const result = validateTask(form);
    setErrors(result.errors);
    if (!Object.keys(result.errors).length) onSave(result.task);
    else if (result.errors.title) titleRef.current?.focus();
  }
  return <section className="editor" aria-labelledby="editor-heading">
    <h2 id="editor-heading">{task ? 'Editar tarea' : 'Nueva tarea'}</h2>
    <form onSubmit={submit} noValidate>
      <div className="field"><label htmlFor="task-title">Título</label>
        <input ref={titleRef} id="task-title" value={form.title} maxLength={80} required placeholder="¿Qué tienes que hacer?"
          onChange={e=>change('title',e.target.value)} aria-invalid={!!errors.title} aria-describedby={errors.title?'title-error':undefined}/>
        {errors.title && <span role="alert" id="title-error" className="error">{errors.title}</span>}
      </div>
      <div className="field"><label htmlFor="task-description">Descripción (opcional)</label>
        <textarea id="task-description" rows={2} maxLength={300} value={form.description} onChange={e=>change('description',e.target.value)}/>
        {errors.description && <span role="alert" className="error">{errors.description}</span>}
      </div>
      <div className="editor-grid">
        <div className="field"><label htmlFor="task-priority">Prioridad</label><select id="task-priority" value={form.priority} onChange={e=>change('priority',e.target.value)}>{Object.entries(PRIORITIES).map(([key,label])=><option value={key} key={key}>{label}</option>)}</select></div>
        <div className="field"><label htmlFor="task-status">Estado</label><select id="task-status" value={form.status} onChange={e=>change('status',e.target.value)}>{Object.entries(STATUSES).map(([key,label])=><option value={key} key={key}>{label}</option>)}</select></div>
        <div className="field"><label htmlFor="task-due">Fecha límite (opcional)</label><input id="task-due" type="date" value={form.due} onChange={e=>change('due',e.target.value)} aria-invalid={!!errors.due} aria-describedby={errors.due?'due-error':undefined}/>{errors.due && <span role="alert" id="due-error" className="error">{errors.due}</span>}</div>
      </div>
      <div className="editor-actions"><button className="button primary" type="submit">Guardar tarea</button><button className="button secondary" type="button" onClick={onCancel}>Cancelar</button></div>
    </form>
  </section>;
}
