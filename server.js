import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';

try { process.loadEnvFile('.env'); } catch (error) { if (error.code !== 'ENOENT') throw error; }
const root = new URL('./dist/', import.meta.url);
const types = {html:'text/html', js:'text/javascript', css:'text/css', svg:'image/svg+xml'};
const port = Number(process.env.PORT || 4173);
const server = http.createServer(async (req,res) => {
  const path = req.url.split('?')[0];
  const file = path === '/' ? 'index.html' : path.slice(1);
  if (!/^[a-zA-Z0-9_-]+\.(html|css|js|svg)$/.test(file)) { res.writeHead(404).end(); return; }
  try {
    const data = await readFile(fileURLToPath(new URL(file, root)));
    res.writeHead(200, {'Content-Type':types[file.split('.').pop()]+'; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}).end(data);
  } catch { res.writeHead(404).end(); }
});
server.listen(port,'127.0.0.1',()=>console.log('EGG is listening on http://127.0.0.1:'+server.address().port));
