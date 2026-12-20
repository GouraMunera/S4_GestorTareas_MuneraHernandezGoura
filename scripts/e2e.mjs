import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { browser, serve, sampleDataset } from './browser.mjs';
const require=createRequire(import.meta.url);
const results=[], accessibility=[], errors=[];
let b, server;
async function test(name,fn) {
  const start=performance.now();
  try { await fn(); results.push({name,status:'passed',ms:Math.round(performance.now()-start)}); console.log('✓ '+name); }
  catch(error){ results.push({name,status:'failed',error:String(error)});throw error; }
}
async function audit(page,name) {
  if (!await page.evaluate(()=>Boolean(window.axe))) await page.addScriptTag({path:require.resolve('axe-core/axe.min.js')});
  const result=await page.evaluate(()=>axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21a','wcag21aa']}}));
  accessibility.push({name,passes:result.passes.length,violations:result.violations.map(x=>({id:x.id,nodes:x.nodes.map(n=>n.target)})),incomplete:result.incomplete.map(x=>x.id)});
  assert.equal(result.violations.length,0,JSON.stringify(accessibility.at(-1)));
}
try {
  await mkdir('evidence',{recursive:true});
  b=await browser();server=await serve('dist');
  const ctx=await b.newContext({viewport:{width:1365,height:900}});
  const page=await ctx.newPage();page.on('pageerror',error=>errors.push(String(error)));
  const heading=name=>page.getByRole('heading',{name,level:3});
  await test('Inicio y lista de ejemplo',async()=>{
    await page.goto(server.url);
    await page.getByRole('heading',{name:'Todas las tareas',level:1}).waitFor();
    assert.equal(await page.locator('[data-task-row]').count(),6);
    await page.screenshot({path:'evidence/escritorio.png',fullPage:true});
  });
  await test('Accesibilidad de la pantalla principal',()=>audit(page,'Escritorio'));
  await test('Creación, validación y edición de tareas',async()=>{
    await page.getByRole('button',{name:'+ Nueva tarea'}).click();
    await page.getByRole('button',{name:'Guardar tarea'}).click();
    await page.getByText('Escribe un título de 1 a 80 caracteres.').waitFor();
    await page.getByLabel('Título',{exact:true}).fill('Entrega de prueba');
    await page.getByLabel('Descripción (opcional)').fill('Revisar antes de enviar.');
    await page.getByLabel('Prioridad',{exact:true}).selectOption('high');
    await page.getByLabel('Estado',{exact:true}).selectOption('progress');
    await page.getByLabel('Fecha límite (opcional)').fill('2027-01-01');
    await page.screenshot({path:'evidence/formulario.png',fullPage:true});
    await audit(page,'Formulario');
    await page.getByRole('button',{name:'Guardar tarea'}).click();
    await heading('Entrega de prueba').waitFor();
    await page.getByRole('button',{name:'Editar: Entrega de prueba'}).click();
    await page.getByLabel('Título',{exact:true}).fill('Entrega editada');
    await page.getByRole('button',{name:'Guardar tarea'}).click();
    await heading('Entrega editada').waitFor();
  });
  await test('Completar, reabrir, filtrar y persistir',async()=>{
    await page.getByRole('checkbox',{name:'Completar: Entrega editada'}).click();
    await page.getByRole('button',{name:/^Completadas/}).click();
    await heading('Entrega editada').waitFor();
    await page.getByRole('checkbox',{name:'Reabrir: Entrega editada'}).click();
    await heading('Entrega editada').waitFor({state:'detached'});
    await page.getByRole('button',{name:/^Pendientes/}).click();
    await page.getByRole('searchbox',{name:'Buscar tareas'}).fill('entrega editada');
    assert.equal(await page.locator('[data-task-row]').count(),1);
    await page.reload();
    await heading('Entrega editada').waitFor();
    assert.equal(await page.getByRole('checkbox',{name:'Completar: Entrega editada'}).isChecked(),false);
  });
  await test('Confirmación de eliminación y foco con Escape',async()=>{
    const del=page.getByRole('button',{name:'Eliminar: Entrega editada'});
    await del.focus();await page.keyboard.press('Enter');
    const dialog=page.getByRole('dialog',{name:'Eliminar tarea'});
    await dialog.waitFor();
    await audit(page,'Confirmación');
    await page.keyboard.press('Escape');
    await dialog.waitFor({state:'detached'});
    assert.equal(await del.evaluate(el=>document.activeElement===el),true);
    await del.click();await dialog.getByRole('button',{name:'Eliminar tarea'}).click();
    await heading('Entrega editada').waitFor({state:'detached'});
  });
  await test('Formulario manejable con teclado y devolución del foco',async()=>{
    const button=page.getByRole('button',{name:'+ Nueva tarea'});
    await button.focus();await page.keyboard.press('Enter');
    assert.equal(await page.getByLabel('Título',{exact:true}).evaluate(el=>el===document.activeElement),true);
    await page.getByRole('button',{name:'Cancelar'}).click();
    assert.equal(await button.evaluate(el=>el===document.activeElement),true);
  });
  await ctx.close();
  const large=await b.newContext({viewport:{width:1365,height:900}});
  await large.addInitScript(data=>localStorage.setItem('gestor-tareas-goura-v1',JSON.stringify(data)),sampleDataset(25));
  const list=await large.newPage();
  await test('Paginación de listas grandes',async()=>{
    await list.goto(server.url);await list.getByText('Página 1 de 3').waitFor();
    assert.equal(await list.locator('[data-task-row]').count(),10);
    await list.getByRole('button',{name:'Siguiente'}).click();
    await list.getByText('Página 2 de 3').waitFor();
    await list.getByRole('searchbox',{name:'Buscar tareas'}).fill('Tarea 0001');
    assert.equal(await list.locator('[data-task-row]').count(),1);
  });
  await large.close();
  const mobile=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,colorScheme:'dark'});
  const phone=await mobile.newPage();phone.on('pageerror',error=>errors.push(String(error)));
  await test('Vista móvil sin desbordamiento y fondo blanco en modo oscuro',async()=>{
    await phone.goto(server.url);await phone.getByRole('heading',{name:'Todas las tareas',level:1}).waitFor();
    assert.equal(await phone.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    const colors=await phone.evaluate(()=>[document.body,...document.querySelectorAll('.task,.sidebar,.header')].map(el=>getComputedStyle(el).backgroundColor));
    assert.ok(colors.every(color=>color==='rgb(255, 255, 255)'),JSON.stringify(colors));
    await phone.screenshot({path:'evidence/movil.png',fullPage:true});
    await audit(phone,'Móvil');
    await phone.getByRole('button',{name:'+ Nueva tarea'}).click();
    assert.equal(await phone.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    await phone.getByLabel('Título',{exact:true}).fill('Tarea móvil');
    await phone.getByRole('button',{name:'Guardar tarea'}).click();
    await phone.getByRole('heading',{name:'Tarea móvil',level:3}).waitFor();
  });
  await mobile.close();
  await test('Ausencia de errores JavaScript no controlados',async()=>assert.deepEqual(errors,[]));
} finally {
  await writeFile('evidence/e2e.json',JSON.stringify({generatedAt:new Date().toISOString(),browser:b?.version(),results,accessibility,pageErrors:errors},null,2)+'\n');
  if(b) await b.close();if(server)await server.close();
}
