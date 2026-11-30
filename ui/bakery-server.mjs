import http from 'node:http';
import { readFile } from 'node:fs/promises';
const port = Number(process.argv[2] ?? 8080);
const routes = new Map([
  ['/', ['bakery.html', 'text/html; charset=utf-8']],
  ['/ethers.js', ['../node_modules/ethers/dist/ethers.min.js', 'text/javascript; charset=utf-8']]
]);
http.createServer(async (req,res) => {
  const file = routes.get(req.url);
  if (!file) return res.writeHead(404).end();
  try {
    const body = await readFile(new URL(file[0], import.meta.url));
    res.writeHead(200, {'Content-Type':file[1]}).end(body);
  } catch {
    res.writeHead(404).end('Keep bakery.html next to bakery-server.mjs and run npm.cmd ci from the project root if dependencies are missing.');
  }
}).listen(port,'127.0.0.1',()=>console.log('Open http://127.0.0.1:'+port+' in Chrome'));
