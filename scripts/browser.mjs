import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
import { chromium } from 'playwright';

const MIME = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.svg':'image/svg+xml', '.json':'application/json' };

export async function serve(directory) {
  const root = resolve(directory);
  const server = createServer(async (req, res) => {
    try {
      const pathname = decodeURIComponent(new URL(req.url,'http://localhost').pathname);
      let file = resolve(root, '.'+pathname);
      if (file !== root && !file.startsWith(root+sep)) { res.writeHead(403).end(); return; }
      if ((await stat(file)).isDirectory()) file = resolve(file,'index.html');
      res.writeHead(200, {'Content-Type': MIME[extname(file)] || 'application/octet-stream', 'Cache-Control':'no-store'});
      res.end(await readFile(file));
    } catch { res.writeHead(404).end('Not found'); }
  });
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
  return { url:'http://127.0.0.1:'+server.address().port+'/', close:()=>new Promise(resolve=>server.close(resolve)) };
}
export async function browser() {
  const executablePath = process.env.CHROMIUM_PATH;
  return chromium.launch({headless:true, ...(executablePath?{executablePath}:{}), args:['--no-sandbox']});
}
export const sampleDataset = (size=1000) => ({ version:1, tasks:Array.from({length:size},(_,i)=>({
  id:'stress-'+i, title:'Tarea '+String(i).padStart(4,'0'), description:'Descripción de prueba número '+i,
  priority:['high','normal','low'][i%3], status:['pending','progress','done'][i%3],
  due:'2026-12-30', createdAt:new Date(Date.UTC(2026,11,20,0,i)).toISOString()
})) });
