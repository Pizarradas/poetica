import http from 'node:http';
import fs from 'node:fs/promises';
import { createReadStream } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');
const port = Number(process.env.PORT || 4173);
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.woff2':'font/woff2','.txt':'text/plain; charset=utf-8','.json':'application/json','.svg':'image/svg+xml','.jpg':'image/jpeg'};
const server = http.createServer(async (req,res)=>{
 try {
  const relative = decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname).replace(/^\/+/, '') || 'index.html';
  const file = path.resolve(root,relative);
  if (!file.startsWith(root+path.sep)) {res.writeHead(403);res.end('Forbidden');return;}
  const st=await fs.stat(file);
  if(!st.isFile()){res.writeHead(404);res.end('Not found');return;}
  res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Content-Length':st.size,'Cache-Control':'no-cache'});
  if(req.method==='HEAD')res.end();else createReadStream(file).pipe(res);
 } catch {res.writeHead(404);res.end('Not found');}
});
server.on('error',e=>{console.error('No se pudo iniciar POETICA:',e.message);process.exitCode=1;});
server.listen(port,'127.0.0.1',()=>console.log('POETICA: http://127.0.0.1:'+port+'  (Ctrl+C para cerrar)'));
