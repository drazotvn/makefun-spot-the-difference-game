// serve.ts — a tiny static server for playing Twin Lanterns locally.
// Run `node serve.ts`, then open the printed address in desktop Chrome.
// It serves only files under game/, refuses paths that climb out of it,
// and needs nothing beyond the Node 22 standard library.

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const gameDir = fileURLToPath(new URL('./game/', import.meta.url));
const port = Number(process.env.PORT ?? 8080);

const contentTypes: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
};

const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url ?? '/', 'http://localhost');
    const requested = url.pathname === '/' ? 'index.html' : decodeURIComponent(url.pathname.slice(1));
    const safePath = normalize(requested).replace(/^(\.\.[/\\])+/, '');
    const filePath = join(gameDir, safePath);
    if (!filePath.startsWith(gameDir)) throw new Error('outside game/');
    const body = await readFile(filePath);
    response.writeHead(200, {
      'content-type': contentTypes[extname(filePath)] ?? 'application/octet-stream',
      'cache-control': 'no-store',
    });
    response.end(body);
  } catch {
    response.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' });
    response.end('Twin Lanterns: not found\n');
  }
});

server.listen(port, () => {
  console.log(`Twin Lanterns is lit at http://localhost:${port}/  (Ctrl+C to dim it)`);
});
