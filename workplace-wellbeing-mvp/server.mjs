import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const mime = { '.html':'text/html; charset=utf-8', '.js':'text/javascript; charset=utf-8', '.css':'text/css; charset=utf-8', '.json':'application/json', '.m4a':'audio/mp4' };
const server = createServer(async (req, res) => {
  const requested = req.url?.split('?')[0] || '/';
  const safe = normalize(requested === '/' ? '/index.html' : requested);
  const file = join(root, safe);
  if (!file.startsWith(root)) { res.writeHead(403); return res.end('Forbidden'); }
  try {
    const body = await readFile(file);
    const type=mime[extname(file)]||'application/octet-stream';
    if(type==='audio/mp4'){
      const range=req.headers.range?.match(/^bytes=(\d*)-(\d*)$/);
      if(range){
        const start=range[1]?Number(range[1]):Math.max(0,body.length-Number(range[2]));
        const end=range[1]&&range[2]?Math.min(body.length-1,Number(range[2])):body.length-1;
        if(start>=body.length||start>end){res.writeHead(416,{'Content-Range':'bytes */'+body.length});return res.end();}
        res.writeHead(206,{'Content-Type':type,'Accept-Ranges':'bytes','Content-Range':'bytes '+start+'-'+end+'/'+body.length,'Content-Length':end-start+1});return res.end(body.subarray(start,end+1));
      }
    }
    res.writeHead(200, { 'Content-Type':type, 'Content-Length':body.length, 'Accept-Ranges':type==='audio/mp4'?'bytes':'none', 'Cache-Control': 'no-store' });
    res.end(body);
  } catch { res.writeHead(404); res.end('Not found'); }
});
server.listen(Number(process.env.PORT || 4173), '0.0.0.0', () => console.log('Becoming MVP running on http://localhost:' + (process.env.PORT || 4173)));
