import { useEffect, useRef } from 'react';

export default function DeleteDialog({ task, onConfirm, onCancel }) {
  const ref = useRef(null);
  useEffect(() => {
    const previous = document.activeElement;
    const dialog = ref.current;
    dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
      previous?.focus();
    };
  }, []);
  return <dialog ref={ref} className="delete-dialog" aria-labelledby="delete-heading" onCancel={event=>{event.preventDefault();onCancel();}}>
    <h2 id="delete-heading">Eliminar tarea</h2>
    <p>¿Quieres eliminar «{task.title}»? Esta acción no se puede deshacer.</p>
    <div className="editor-actions"><button className="button secondary" onClick={onCancel} autoFocus>Cancelar</button><button className="button danger" onClick={onConfirm}>Eliminar tarea</button></div>
  </dialog>;
}
