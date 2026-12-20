import { mkdtemp, rm, symlink, writeFile, mkdir, readdir, stat } from 'node:fs/promises';
import { resolve, join } from 'node:path';
import { tmpdir } from 'node:os';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { browser, serve, sampleDataset } from './browser.mjs';

const root=process.cwd();
const args=process.argv.slice(2);
const baselineFlag=args.indexOf('--baseline-dir');
const baselineRefFlag=args.indexOf('--baseline-ref');
const baselineRef=baselineRefFlag>=0?args[baselineRefFlag+1]:null;
const trials=7;
let temporary;
let baseline;
if (baselineFlag>=0) baseline=resolve(args[baselineFlag+1]);
else {
  if (!baselineRef) throw new Error('Indica --baseline-ref <commit> o --baseline-dir <dist>');
  temporary=await mkdtemp(join(tmpdir(),'tareas-base-'));
  const tree=execFileSync('git',['archive','--format=tar',baselineRef],{cwd:root,maxBuffer:20_000_000});
  execFileSync('tar',['-xf','-','-C',temporary],{input:tree});
  await symlink(join(root,'node_modules'),join(temporary,'node_modules'),'junction');
  execFileSync(process.execPath,[join(root,'node_modules/vite/bin/vite.js'),'build'],{cwd:temporary,stdio:'inherit'});
  baseline=join(temporary,'dist');
}
const median=values=>[...values].sort((a,b)=>a-b)[Math.floor(values.length/2)];
async function run(page,url,dataset) {
  await page.addInitScript(data=>{
    localStorage.setItem('gestor-tareas-goura-v1',JSON.stringify(data));
    window.firstRowsPaint=null;
    const observer=new MutationObserver(()=>{
      if(document.querySelector('[data-task-row]')){
        observer.disconnect();
        requestAnimationFrame(()=>requestAnimationFrame(()=>{window.firstRowsPaint=performance.now();}));
      }
    });
    observer.observe(document,{childList:true,subtree:true});
  },dataset);
  await page.goto(url);
  await page.waitForFunction(()=>window.firstRowsPaint!==null);
  const initial=await page.evaluate(()=>({ firstRowsPaint:window.firstRowsPaint, rows:document.querySelectorAll('[data-task-row]').length, nodes:document.querySelectorAll('*').length }));
  await page.evaluate(()=>{window.filterStart=performance.now();});
  await page.getByRole('searchbox',{name:'Buscar tareas'}).fill('Tarea 09');
  await page.getByText('100 de 1000 tareas',{exact:true}).waitFor();
  const filterMs=await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve(performance.now()-window.filterStart)))));
  const filteredRows=await page.locator('[data-task-row]').count();
  return {...initial,filterMs,filteredRows};
}

let b, before, after;
try {
  b=await browser(); before=await serve(baseline); after=await serve(resolve('dist'));
  const raw={before:[],after:[]};
  // Alternar ambos builds reduce el sesgo temporal. Cada ejecución usa un contexto nuevo.
  for(let i=-1;i<trials;i++) {
    const order=i%2===0?['before','after']:['after','before'];
    for(const variant of order) {
      const context=await b.newContext({viewport:{width:1365,height:900},deviceScaleFactor:1});
      try { const page=await context.newPage(); const result=await run(page,variant==='before'?before.url:after.url,sampleDataset()); if(i>=0) raw[variant].push(result); }
      finally { await context.close(); }
    }
  }
  const summary={};
  for(const stage of ['before','after']) summary[stage]=Object.fromEntries(Object.keys(raw[stage][0]).map(key=>[key,Math.round(median(raw[stage].map(x=>x[key]))*100)/100]));
  assert.equal(summary.before.rows,1000);
  assert.equal(summary.before.filteredRows,100);
  assert.ok(summary.after.rows===10 && summary.after.filteredRows===10,'El paginado debe limitar las filas visibles.');
  const report={generatedAt:new Date().toISOString(),browser:b.version(),node:process.version,scenario:'Lista sintética de 1000 tareas (prueba de estrés), 1365×900; 1 calentamiento, 7 mediciones alternadas por versión, contexto nuevo por medición. Tiempo de inicio: navegación hasta dos frames tras detectar filas; búsqueda: desde antes de fill hasta dos frames tras el resultado. Es una aproximación de UI, no Lighthouse ni garantía universal.',baselineRef,summary,raw};
  await mkdir('evidence',{recursive:true});
  await writeFile('evidence/performance.json',JSON.stringify(report,null,2)+'\n');
  console.log(JSON.stringify(summary,null,2));
} finally { if(b) await b.close(); if(before) await before.close(); if(after) await after.close(); if(temporary) await rm(temporary,{recursive:true,force:true}); }
