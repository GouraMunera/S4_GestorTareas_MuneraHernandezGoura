import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const directory=resolve('dist');
let html=await readFile(resolve(directory,'index.html'),'utf8');
const script=html.match(/<script type="module" crossorigin src="([^"]+)"><\/script>/);
const css=html.match(/<link rel="stylesheet" crossorigin href="([^"]+)">/);
if(!script||!css) throw new Error('Ejecuta npm run build primero.');
const bundle=await readFile(resolve(directory,script[1]),'utf8');
const styles=await readFile(resolve(directory,css[1]),'utf8');
const favicon=await readFile(resolve(directory,'favicon.svg'),'utf8');
html=html.replace(script[0],()=>'<script type="module">'+bundle.replace(/<\/script/gi,'<\\/script')+'</script>')
  .replace(css[0],()=>'<style>'+styles+'</style>')
  .replace(/<link rel="icon"[^>]*>/,()=>'<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,'+encodeURIComponent(favicon)+'">');
await writeFile('ABRIR_TAREAS.html',html);
console.log('Vista autónoma generada: ABRIR_TAREAS.html');
