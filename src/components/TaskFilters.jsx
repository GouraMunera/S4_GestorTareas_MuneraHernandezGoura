import { PRIORITIES } from '../domain/tasks.js';

export default function TaskFilters({ filters, onChange, onReset }) {
  return <div className="filters">
    <label className="search"><span>Buscar tareas</span><input type="search" placeholder="Título o descripción" value={filters.query} onChange={e=>onChange('query',e.target.value)}/></label>
    <label><span>Prioridad</span><select aria-label="Filtrar por prioridad" value={filters.priority} onChange={e=>onChange('priority',e.target.value)}>
      <option value="all">Todas</option>{Object.entries(PRIORITIES).map(([key,label])=><option value={key} key={key}>{label}</option>)}</select></label>
    <label><span>Ordenar por</span><select aria-label="Ordenar tareas" value={filters.sort} onChange={e=>onChange('sort',e.target.value)}><option value="recent">Más recientes</option><option value="date">Fecha límite</option><option value="priority">Prioridad</option></select></label>
    {(filters.query || filters.priority!=='all' || filters.sort!=='recent') && <button className="text-action reset" onClick={onReset}>Limpiar filtros</button>}
  </div>;
}
