import { describe, it, expect } from 'vitest';
import { validateTask, isDate, todayKey, isOverdue, getCounts, queryTasks, addTask, updateTask, deleteTask, toggleTask, EMPTY_TASK, formatDue } from '../src/domain/tasks.js';
const date = '2026-12-20';
const make = (id, values) => ({ ...EMPTY_TASK, id, title: id, createdAt:'2026-12-20T12:00:00Z', ...values });
const tasks = [
  make('a',{title:'Práctica de React',priority:'high',due:'2026-12-21',status:'pending'}),
  make('b',{title:'Lectura',description:'Preparar React',priority:'low',due:'2026-12-19',status:'progress',createdAt:'2026-12-20T13:00:00Z'}),
  make('c',{title:'Exposición',priority:'normal',due:'2026-12-18',status:'done'}),
  make('d',{title:'Organizar',priority:'normal'}),
];
const filters = { query:'', priority:'all', status:'all', sort:'recent' };

describe('Validación de tareas',()=>{
  it('recorta espacios y acepta campos opcionales vacíos',()=>{
    const result=validateTask({...EMPTY_TASK,title:'  Mi tarea  ',description:'  nota  '});
    expect(result.errors).toEqual({});
    expect(result.task).toMatchObject({title:'Mi tarea',description:'nota',due:''});
  });
  it.each(['','   ','x'.repeat(81)])('rechaza título inválido %s',title=>{
    expect(validateTask({...EMPTY_TASK,title}).errors.title).toBeTruthy();
  });
  it('limita la descripción y valida estado y prioridad',()=>{
    expect(validateTask({...EMPTY_TASK,title:'Tarea',description:'x'.repeat(301),priority:'wrong',status:'wrong'}).errors)
      .toMatchObject({description:expect.any(String),priority:expect.any(String),status:expect.any(String)});
  });
  it.each(['2026-02-30','20/12/2026','2026-13-01','2026-12-2'])('rechaza fecha inválida %s',due=>{
    expect(isDate(due)).toBe(false);
    expect(validateTask({...EMPTY_TASK,title:'Tarea',due}).errors.due).toBeTruthy();
  });
  it('acepta fecha válida y formatea la fecha local',()=>{
    expect(isDate('2028-02-29')).toBe(true);
    expect(todayKey(new Date(2026,11,20))).toBe(date);
    expect(formatDue('2026-12-20')).toMatch(/2026/);
    expect(formatDue('')).toBe('Sin fecha');
  });
});

describe('Filtros, vencimiento y progreso',()=>{
  it('detecta vencidas sin contar las completadas ni las que vencen hoy',()=>{
    expect(isOverdue(tasks[1],date)).toBe(true);
    expect(isOverdue(tasks[2],date)).toBe(false);
    expect(isOverdue({...tasks[0],due:date},date)).toBe(false);
    expect(isOverdue(tasks[3],date)).toBe(false);
  });
  it('calcula los cinco conteos',()=>{
    expect(getCounts(tasks,date)).toEqual({all:4,pending:2,progress:1,done:1,overdue:1});
    expect(getCounts([],date)).toEqual({all:0,pending:0,progress:0,done:0,overdue:0});
  });
  it('busca en título y descripción sin distinguir tildes ni mayúsculas',()=>{
    expect(queryTasks(tasks,{...filters,query:'PRACTICA'},date).map(x=>x.id)).toEqual(['a']);
    expect(queryTasks(tasks,{...filters,query:'react'},date).map(x=>x.id)).toEqual(['b','a']);
  });
  it.each([['pending',['a','d']],['progress',['b']],['done',['c']],['overdue',['b']]])('filtra el estado %s',(status,ids)=>{
    expect(queryTasks(tasks,{...filters,status},date).map(x=>x.id)).toEqual(ids);
  });
  it('combina prioridad y búsqueda',()=>{
    expect(queryTasks(tasks,{...filters,priority:'high',query:'React'},date).map(x=>x.id)).toEqual(['a']);
    expect(queryTasks(tasks,{...filters,priority:'low',query:'ausente'},date)).toEqual([]);
  });
  it('ordena por fecha con las tareas sin fecha al final',()=>{
    expect(queryTasks(tasks,{...filters,sort:'date'},date).map(x=>x.id)).toEqual(['c','b','a','d']);
  });
  it('ordena por prioridad sin modificar el original',()=>{
    expect(queryTasks(tasks,{...filters,sort:'priority'},date).map(x=>x.id)).toEqual(['a','c','d','b']);
    expect(tasks.map(x=>x.id)).toEqual(['a','b','c','d']);
  });
});

describe('Operaciones',()=>{
  it('crea tareas sin mutar los datos originales',()=>{
    const result=addTask(tasks,{...EMPTY_TASK,title:'Nueva'},'n','2026-12-20T14:00:00Z');
    expect(result[0]).toMatchObject({id:'n',title:'Nueva',status:'pending'});
    expect(tasks).toHaveLength(4);
  });
  it('edita sin cambiar la identidad ni creación',()=>{
    const result=updateTask(tasks,'a',{title:'Editada',id:'wrong',createdAt:'wrong'});
    expect(result[0]).toMatchObject({title:'Editada',id:'a',createdAt:tasks[0].createdAt});
    expect(result[1]).toBe(tasks[1]);
    expect(tasks[0].title).toBe('Práctica de React');
  });
  it('completa y reabre tareas',()=>{
    const completed=toggleTask(tasks,'b');
    expect(completed[1].status).toBe('done');
    expect(toggleTask(completed,'b')[1].status).toBe('pending');
    expect(tasks[1].status).toBe('progress');
  });
  it('elimina solo la tarea seleccionada',()=>{
    expect(deleteTask(tasks,'c').map(x=>x.id)).toEqual(['a','b','d']);
    expect(deleteTask(tasks,'absent')).toEqual(tasks);
  });
});
