// Serveur statique minimal (sans dépendance) pour le développement et les tests de bout en bout.
//   npm run serve [-- port]       → http://localhost:8000/
// L'atelier fonctionne aussi en ouvrant index.html directement (file://) ; un serveur n'est
// utile que pour les outils qui refusent file://. Pensez à « npm run build » après une
// modification de src/.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { AddressInfo } from 'node:net';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.md': 'text/markdown; charset=utf-8',
};

function createServer(): http.Server {
  return http.createServer((req, res) => {
    const url = new URL(req.url ?? '/', 'http://localhost');
    const rel = decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname);
    const file = path.normalize(path.join(ROOT, rel));
    // pas de sortie du dossier du projet
    if (!file.startsWith(ROOT + path.sep)) {
      res.writeHead(403).end();
      return;
    }
    fs.readFile(file, (err, data) => {
      if (err) {
        res.writeHead(404).end('Not found');
        return;
      }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
      res.end(data);
    });
  });
}

/** Démarre le serveur ; port 0 = un port libre au hasard. */
export function start(port = 0): Promise<{ server: http.Server; url: string }> {
  return new Promise((resolve) => {
    const server = createServer();
    server.listen(port, '127.0.0.1', () =>
      resolve({ server, url: `http://127.0.0.1:${(server.address() as AddressInfo).port}/` }),
    );
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  start(Number(process.argv[2]) || 8000).then(({ url }) => console.log(`Atelier servi sur ${url}`));
}
