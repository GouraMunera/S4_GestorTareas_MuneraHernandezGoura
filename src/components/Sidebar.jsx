export const VIEWS = [
  ['all','Todas las tareas'], ['pending','Pendientes'], ['progress','En curso'],
  ['done','Completadas'], ['overdue','Vencidas']
];

export default function Sidebar({ counts, status, onChange }) {
  const percentage = counts.all ? Math.round(counts.done / counts.all * 100) : 0;
  return <aside className="sidebar">
    <nav aria-label="Filtrar tareas por estado">
      <h2>Mis tareas</h2>
      {VIEWS.map(([value,label])=><button type="button" key={value} className={'nav-item '+(status===value?'selected':'')}
        aria-pressed={status===value} onClick={()=>onChange(value)}>
        <span>{label}</span><span className="nav-count" data-count={value}>{counts[value]}</span>
      </button>)}
    </nav>
    <section className="progress-overview" aria-label="Progreso de tareas">
      <h2>Progreso general</h2>
      <p><strong>{percentage}%</strong> completado</p>
      <progress value={counts.done} max={counts.all || 1} aria-label="Tareas completadas"/>
      <p className="muted">{counts.done} de {counts.all} tareas</p>
    </section>
  </aside>;
}
