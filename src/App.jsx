import { useState, useRef, useEffect } from 'react';
import { useTasks } from './hooks/useTasks.js';
import { addTask, updateTask, deleteTask, toggleTask, getCounts, queryTasks, todayKey } from './domain/tasks.js';
import Sidebar, { VIEWS } from './components/Sidebar.jsx';
import TaskEditor from './components/TaskEditor.jsx';
import TaskList from './components/TaskList.jsx';
import TaskFilters from './components/TaskFilters.jsx';
import DeleteDialog from './components/DeleteDialog.jsx';

const INITIAL = { query:'', priority:'all', status:'all', sort:'recent' };

export default function App() {
  const { tasks, setTasks, warning, demo } = useTasks();
  const [filters, setFilters] = useState(INITIAL);
  const [editor, setEditor] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [notice, setNotice] = useState('');
  const [today, setToday] = useState(todayKey);
  const newButton = useRef(null);
  const editorOrigin = useRef(null);
  useEffect(() => {
    const timer = setInterval(() => setToday(todayKey()), 60000);
    return () => clearInterval(timer);
  }, []);
  const counts = getCounts(tasks,today);
  const filtered = queryTasks(tasks, filters, today);

  function changeFilter(key,value) { setFilters(old=>({...old,[key]:value})); }
  function resetFilters() { setFilters(old=>({...INITIAL,status:old.status})); }
  function edit(task) { editorOrigin.current = document.activeElement; setEditor({ task }); }
  function closeEditor() {
    setEditor(null);
    (editorOrigin.current?.isConnected ? editorOrigin.current : newButton.current)?.focus();
  }
  function save(values) {
    if (editor.task) {
      setTasks(old=>updateTask(old,editor.task.id,values));
      setNotice('Tarea actualizada.');
    } else {
      const id = globalThis.crypto?.randomUUID?.() || Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
      const createdAt = new Date().toISOString();
      setTasks(old=>addTask(old,values,id,createdAt));
      setFilters(INITIAL);
      setNotice('Tarea creada.');
    }
    closeEditor();
  }
  function toggle(id) { setTasks(old=>toggleTask(old,id)); setNotice('Estado actualizado.'); }
  function remove() {
    setTasks(old=>deleteTask(old,deleting.id)); setDeleting(null); setNotice('Tarea eliminada.');
    newButton.current?.focus();
  }
  return <>
    <a href="#main" className="skip">Ir al contenido</a>
    <header className="header"><div className="header-inner"><span className="brand">Gestor de tareas</span><span className="local">Datos guardados en este navegador</span></div></header>
    <div className="layout">
      <Sidebar counts={counts} status={filters.status} onChange={value=>changeFilter('status',value)}/>
      <main id="main" className="main" tabIndex={-1}>
        <div className="heading"><h1>{VIEWS.find(([key])=>key===filters.status)[1]}</h1>
          <button ref={newButton} className="button primary" onClick={()=>edit(null)}>+ Nueva tarea</button></div>
        {warning && <p className="warning" role="alert">{warning}</p>}
        {demo && <p className="hint">Puedes editar o eliminar las tareas de ejemplo.</p>}
        <div className="notice" role="status" aria-live="polite">{notice}</div>
        {editor && <TaskEditor key={editor.task?.id || 'new'} task={editor.task} onSave={save} onCancel={closeEditor}/>}
        <TaskFilters filters={filters} onChange={changeFilter} onReset={resetFilters}/>
        <p className="result-count" data-result-count>{filtered.length} de {tasks.length} tareas</p>
        <TaskList tasks={filtered} today={today} onEdit={edit} onToggle={toggle} onDelete={setDeleting}/>
      </main>
    </div>
    {deleting && <DeleteDialog task={deleting} onConfirm={remove} onCancel={()=>setDeleting(null)}/>}
    <footer className="footer">Proyecto académico — Goura Hari Munera Hernández</footer>
  </>;
}
