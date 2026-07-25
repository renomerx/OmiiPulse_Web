import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = path.join(root, 'public');

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json'
};

async function resolveRequest(urlPath) {
  const decoded = decodeURIComponent(urlPath.split('?')[0]);
  const safePath = decoded.replace(/^\/+/, '');
  let candidate = path.resolve(publicDir, safePath);
  if (!candidate.startsWith(publicDir)) return null;

  try {
    const details = await stat(candidate);
    if (details.isDirectory()) candidate = path.join(candidate, 'index.html');
  } catch {
    if (!path.extname(candidate)) candidate = path.join(candidate, 'index.html');
  }

  try {
    const details = await stat(candidate);
    return details.isFile() ? candidate : null;
  } catch {
    const fallback = path.join(publicDir, '404.html');
    try { await stat(fallback); return fallback; } catch { return null; }
  }
}

export function startServer(port = Number(process.env.PORT) || 4173) {
  const server = createServer(async (request, response) => {
    try {
      const file = await resolveRequest(request.url || '/');
      if (!file) {
        response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        response.end('Not found');
        return;
      }
      const is404 = file.endsWith(`${path.sep}404.html`) && request.url !== '/404.html';
      response.writeHead(is404 ? 404 : 200, {
        'Content-Type': mimeTypes[path.extname(file).toLowerCase()] || 'application/octet-stream',
        'Cache-Control': 'no-cache'
      });
      createReadStream(file).pipe(response);
    } catch (error) {
      response.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      response.end('Development server error');
      console.error(error);
    }
  });

  server.listen(port, '127.0.0.1', () => {
    console.log(`\nOmiiPulse is ready at http://localhost:${port}`);
    console.log('This terminal stays open while the development server is running.');
    console.log('Press Ctrl+C to stop.\n');
  });
  return server;
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectRun) startServer();
