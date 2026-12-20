import { it, expect, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../src/App.jsx';
import { saveTasks, STORAGE_KEY } from '../src/domain/storage.js';
import { EMPTY_TASK } from '../src/domain/tasks.js';

const user = () => userEvent.setup();
const rows = () => screen.queryAllByRole('listitem');
const title = name => screen.getByRole('heading',{name,level:3});
async function create(u,name='Probar aplicación') {
  await u.click(screen.getByRole('button',{name:'+ Nueva tarea'}));
  await u.type(screen.getByLabelText('Título'),name);
  await u.type(screen.getByLabelText('Descripción (opcional)'),'Una nota');
  await u.selectOptions(screen.getByRole('combobox',{name:'Prioridad',exact:true}),'high');
  await u.click(screen.getByRole('button',{name:'Guardar tarea'}));
}

it('muestra ejemplos, progreso y filtros de estado',async()=>{
  const u=user();render(<App/>);
  expect(rows()).toHaveLength(6);
  await u.click(screen.getByRole('button',{name:/^Completadas/}));
  expect(rows()).toHaveLength(1);
  expect(title('Leer material de la semana')).toBeVisible();
  await u.click(screen.getByRole('button',{name:/^Vencidas/}));
  expect(title('Revisar calendario académico')).toBeVisible();
});
it('crea una tarea y la conserva después de remontar',async()=>{
  const u=user();const {unmount}=render(<App/>);
  await create(u);
  expect(title('Probar aplicación')).toBeVisible();
  expect(rows()).toHaveLength(7);
  unmount();render(<App/>);
  expect(title('Probar aplicación')).toBeVisible();
});
it('rechaza un título vacío y permite cancelar',async()=>{
  const u=user();render(<App/>);
  const button=screen.getByRole('button',{name:'+ Nueva tarea'});
  await u.click(button);
  await u.click(screen.getByRole('button',{name:'Guardar tarea'}));
  expect(screen.getByText('Escribe un título de 1 a 80 caracteres.')).toBeVisible();
  await u.click(screen.getByRole('button',{name:'Cancelar'}));
  expect(screen.queryByLabelText('Título')).not.toBeInTheDocument();
  expect(button).toHaveFocus();
});
it('edita titulo, estado y prioridad',async()=>{
  const u=user();render(<App/>);
  await u.click(screen.getByRole('button',{name:'Editar: Organizar archivos del curso'}));
  await u.clear(screen.getByLabelText('Título'));await u.type(screen.getByLabelText('Título'),'Organizar carpeta');
  await u.selectOptions(screen.getByLabelText('Estado'),'progress');
  await u.selectOptions(screen.getByRole('combobox',{name:'Prioridad',exact:true}),'low');
  await u.click(screen.getByRole('button',{name:'Guardar tarea'}));
  expect(title('Organizar carpeta')).toBeVisible();
  await u.click(screen.getByRole('button',{name:/^En curso/}));
  expect(title('Organizar carpeta')).toBeVisible();
});
it('completa y reabre con la casilla',async()=>{
  const u=user();render(<App/>);
  await u.click(screen.getByRole('checkbox',{name:'Completar: Preparar exposición'}));
  expect(screen.getByRole('checkbox',{name:'Reabrir: Preparar exposición'})).toBeChecked();
  await u.click(screen.getByRole('checkbox',{name:'Reabrir: Preparar exposición'}));
  expect(screen.getByRole('checkbox',{name:'Completar: Preparar exposición'})).not.toBeChecked();
});
it('busca, filtra prioridad, ordena y limpia filtros',async()=>{
  const u=user();render(<App/>);
  await u.type(screen.getByRole('searchbox',{name:'Buscar tareas'}),'programacion');
  expect(rows()).toHaveLength(1);
  await u.selectOptions(screen.getByLabelText('Filtrar por prioridad'),'low');
  expect(screen.getByText('No hay tareas para mostrar')).toBeVisible();
  await u.click(screen.getByRole('button',{name:'Limpiar filtros'}));
  await u.selectOptions(screen.getByLabelText('Ordenar tareas'),'priority');
  expect(rows()).toHaveLength(6);
  expect(within(rows()[0]).getByText('Prioridad alta')).toBeVisible();
});
it('pide confirmación y permite eliminar',async()=>{
  const u=user();render(<App/>);
  const name='Eliminar: Organizar archivos del curso';
  await u.click(screen.getByRole('button',{name}));
  let d=screen.getByRole('dialog',{name:'Eliminar tarea'});
  await u.click(within(d).getByRole('button',{name:'Cancelar'}));
  expect(title('Organizar archivos del curso')).toBeVisible();
  await u.click(screen.getByRole('button',{name}));
  d=screen.getByRole('dialog',{name:'Eliminar tarea'});
  await u.click(within(d).getByRole('button',{name:'Eliminar tarea'}));
  expect(screen.queryByRole('heading',{name:'Organizar archivos del curso'})).not.toBeInTheDocument();
});
it('pagina listas grandes, navega y vuelve a la primera página al buscar',async()=>{
  const u=user();
  saveTasks(localStorage,Array.from({length:23},(_,i)=>({...EMPTY_TASK,id:'t'+i,title:'Tarea '+i,createdAt:'2026-12-20T12:00:00Z'})));
  render(<App/>);
  expect(rows()).toHaveLength(10);
  expect(screen.getByText('Página 1 de 3')).toBeVisible();
  await u.click(screen.getByRole('button',{name:'Siguiente'}));
  expect(screen.getByText('Página 2 de 3')).toBeVisible();
  await u.click(screen.getByRole('button',{name:'Anterior'}));
  await u.click(screen.getByRole('button',{name:'Siguiente'}));
  await u.type(screen.getByRole('searchbox',{name:'Buscar tareas'}),'Tarea 22');
  expect(rows()).toHaveLength(1);
  expect(title('Tarea 22')).toBeVisible();
});
it('avisa si el almacenamiento no puede recuperar datos',()=>{
  localStorage.setItem(STORAGE_KEY,'mal');
  render(<App/>);expect(screen.getByRole('alert')).toHaveTextContent('No se pudieron recuperar');
  expect(localStorage.getItem(STORAGE_KEY)).toBe('mal');
});
it('avisa cuando no puede guardar cambios',()=>{
  const spy=vi.spyOn(Storage.prototype,'setItem').mockImplementation(()=>{throw Error('lleno')});
  try {render(<App/>);expect(screen.getByRole('alert')).toHaveTextContent('No se pudieron guardar');}
  finally{spy.mockRestore();}
});
