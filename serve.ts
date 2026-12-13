// Local preview server for Lantern Shoal: serves game/ as static files.
// Usage: node serve.ts [port]   then open the printed address.

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(fileURLToPath(new URL('.', import.meta.url)), 'game');
const port = Number(process.argv[2] || 8091);
const types: Record<string, string> = {
'.html': 'text/html; charset=utf-8',
'.css': 'text/css; charset=utf-8',
'.js': 'text/javascript; charset=utf-8',
'.json': 'application/json',
'.png': 'image/png',
'.jpg': 'image/jpeg',
};

createServer(async (req, res) => {
const url = new URL(req.url || '/', 'http://localhost');
const rel = normalize(decodeURIComponent(url.pathname)).replace(/^(\.\.[/\\])+/, '');
const file = join(root, rel === '/' || rel === '.' ? 'index.html' : rel);
try {
const body = await readFile(file);
res.writeHead(200, { 'content-type': types[extname(file)] || 'application/octet-stream' });
res.end(body);
} catch {
res.writeHead(404, { 'content-type': 'text/plain' });
res.end('not found');
}
}).listen(port, () => {
console.log('Lantern Shoal at http://localhost:' + port + '/');
});
