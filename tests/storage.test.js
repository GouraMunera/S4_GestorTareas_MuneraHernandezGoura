import { it, expect } from 'vitest';
import { loadTasks, saveTasks, STORAGE_KEY } from '../src/domain/storage.js';
import { EMPTY_TASK } from '../src/domain/tasks.js';
const valid={...EMPTY_TASK,id:'x',title:'Tarea',createdAt:'2026-12-20T12:00:00Z'};
it('carga ejemplos solo cuando no hay datos',()=>{
  const result=loadTasks(localStorage);
  expect(result.demo).toBe(true);expect(result.tasks).toHaveLength(6);
});
it('guarda y recupera exactamente los registros',()=>{
  expect(saveTasks(localStorage,[valid])).toBe(true);
  expect(loadTasks(localStorage)).toEqual({tasks:[valid],warning:'',demo:false});
});
it('conserva una lista vacía sin regresar los ejemplos',()=>{
  saveTasks(localStorage,[]);expect(loadTasks(localStorage).tasks).toEqual([]);
  expect(loadTasks(localStorage).demo).toBe(false);
});
it.each(['{','{"version":2,"tasks":[]}','{"version":1,"tasks":[null]}'])('avisa sin sobrescribir datos corruptos %s',value=>{
  localStorage.setItem(STORAGE_KEY,value);
  expect(loadTasks(localStorage).warning).toBeTruthy();
  expect(localStorage.getItem(STORAGE_KEY)).toBe(value);
});
it('rechaza identificadores duplicados y tareas inválidas',()=>{
  saveTasks(localStorage,[valid,valid]);expect(loadTasks(localStorage).warning).toBeTruthy();
  saveTasks(localStorage,[{...valid,title:''}]);expect(loadTasks(localStorage).warning).toBeTruthy();
});
it('maneja errores de lectura o guardado',()=>{
  expect(loadTasks({getItem(){throw Error('bloqueado')}}).warning).toBeTruthy();
  expect(saveTasks({setItem(){throw Error('lleno')}},[])).toBe(false);
});
