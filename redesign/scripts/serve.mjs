import http from 'node:http';import fs from 'node:fs/promises';import path from 'node:path';
const root=path.resolve('public');const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.json':'application/json','.webmanifest':'application/manifest+json','.txt':'text/plain','.xml':'application/xml','.ttf':'font/ttf','.jpg':'image/jpeg','.png':'image/png','.ico':'image/x-icon','.webp':'image/webp','.svg':'image/svg+xml','.pdf':'application/pdf'};
http.createServer(async(req,res)=>{try{
  const pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/\/+$/,'')||'/';
  const file=pathname==='/'?'/index.html':path.extname(pathname)?pathname:pathname+'.html';
  const p=path.resolve(root,'.'+file);if(!p.startsWith(root+path.sep))throw Error();
  const bytes=await fs.readFile(p);res.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream'});res.end(bytes);
}catch{res.writeHead(404);res.end('Not found')}}).listen(Number(process.env.PORT||process.argv[process.argv.indexOf('--port')+1])||3000,'0.0.0.0');
