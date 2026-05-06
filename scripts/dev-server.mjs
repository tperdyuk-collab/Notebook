import http from 'node:http';
import { createReadStream, existsSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';

const port = Number(process.env.PORT || 5173);
const root = process.cwd();
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json; charset=utf-8'
};

const server = http.createServer((request, response) => {
  const url = new URL(request.url ?? '/', `http://${request.headers.host}`);
  const safePath = normalize(url.pathname).replace(/^\.\.(\/|$)/, '');
  const filePath = join(root, safePath === '/' ? 'index.html' : safePath);
  const finalPath = existsSync(filePath) ? filePath : join(root, 'index.html');
  response.setHeader('Content-Type', types[extname(finalPath)] ?? 'application/octet-stream');
  createReadStream(finalPath).pipe(response);
});

server.listen(port, '0.0.0.0', () => {
  console.log(`Notebook dev server: http://localhost:${port}`);
});
