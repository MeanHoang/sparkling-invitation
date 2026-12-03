// Production server: serves the built app from dist/ plus the API. Run: npm run build && npm start
import http from 'node:http';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { handleApiRequest } from './api.js';

process.env.SHARE_PAGES = '1';
const PORT = Number(process.env.PORT) || 8787;
const DIST_DIR = path.resolve('dist');
const CONTENT_TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml',
  '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.ico': 'image/x-icon',
};

http.createServer(async (request, response) => {
  if (await handleApiRequest(request, response)) return;
  await serveStaticFile(request, response);
}).listen(PORT, () => console.log(`Invitation server on http://localhost:${PORT}`));

async function serveStaticFile(request, response) {
  const requestedPath = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
  const filePath = path.join(DIST_DIR, path.normalize(requestedPath));
  const insideDist = filePath.startsWith(DIST_DIR);
  let fileToSend = path.join(DIST_DIR, 'index.html'); // single-page app fallback (/i/<id>)
  if (insideDist) {
    try {
      if ((await fs.stat(filePath)).isFile()) fileToSend = filePath;
    } catch (error) {
      // not a real file: keep the fallback
    }
  }
  const body = await fs.readFile(fileToSend);
  const isAsset = fileToSend.includes(path.join('dist', 'assets'));
  response.writeHead(200, {
    'Content-Type': CONTENT_TYPES[path.extname(fileToSend)] || 'application/octet-stream',
    'Cache-Control': isAsset ? 'public, max-age=31536000, immutable' : 'no-cache',
  });
  response.end(body);
}
