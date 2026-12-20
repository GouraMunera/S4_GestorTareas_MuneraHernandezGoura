export default function Pagination({ page, pages, onChange }) {
  if (pages <= 1) return null;
  return <nav className="pagination" aria-label="Páginas de tareas">
    <button className="button secondary" disabled={page===1} onClick={()=>onChange(page-1)}>Anterior</button>
    <span aria-live="polite">Página {page} de {pages}</span>
    <button className="button secondary" disabled={page===pages} onClick={()=>onChange(page+1)}>Siguiente</button>
  </nav>;
}
