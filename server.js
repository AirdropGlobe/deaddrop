// DeadDrop — zero-dependency Node server.
// Notes live in memory only: "bury" a note, get a one-time link; the first
// successful read cremates the note. Expired notes rot away on a timer.

import { createServer } from 'node:http';
import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('.', import.meta.url));
const PUBLIC = join(ROOT, 'public');
const PORT = process.env.PORT || 4173;
const MAX_BODY = 64 * 1024; // 64 KiB
const MAX_TTL_MIN = 7 * 24 * 60; // 7 days

/** @type {Map<string, {body: string, expiresAt: number, readsLeft: number, seal?: {salt: Buffer, hash: Buffer}}>} */
const graves = new Map();

const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml' };

function sendJson(res, status, obj) {
  const data = JSON.stringify(obj);
  res.writeHead(status, { 'content-type': 'application/json', 'content-length': Buffer.byteLength(data) });
  res.end(data);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on('data', (c) => {
      size += c.length;
      if (size > MAX_BODY) { reject(new Error('too-large')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function sweep() {
  const now = Date.now();
  for (const [id, g] of graves) if (g.expiresAt <= now) graves.delete(id);
}
setInterval(sweep, 30_000).unref();

const server = createServer(async (req, res) => {
  const url = new URL(req.url, 'http://localhost');

  if (req.method === 'POST' && url.pathname === '/api/bury') {
    try {
      const { body, ttlMinutes, passphrase } = JSON.parse(await readBody(req));
      if (typeof body !== 'string' || body.trim().length === 0) return sendJson(res, 400, { error: 'empty-body' });
      if (body.length > 16_000) return sendJson(res, 400, { error: 'body-too-long' });
      const ttl = Math.min(Math.max(Number(ttlMinutes) || 60, 1), MAX_TTL_MIN);
      const id = randomBytes(9).toString('base64url');
      const grave = { body, expiresAt: Date.now() + ttl * 60_000, readsLeft: 1 };
      if (typeof passphrase === 'string' && passphrase.length > 0) {
        const salt = randomBytes(16);
        const hash = scryptSync(passphrase, salt, 32);
        grave.seal = { salt, hash };
      }
      graves.set(id, grave);
      return sendJson(res, 201, { id, path: `/g/${id}`, expiresAt: new Date(Date.now() + ttl * 60_000).toISOString() });
    } catch {
      return sendJson(res, 400, { error: 'bad-request' });
    }
  }

  const graveMatch = url.pathname.match(/^\/api\/grave\/([\w-]+)$/);
  if (req.method === 'GET' && graveMatch) {
    const g = graves.get(graveMatch[1]);
    if (!g || g.expiresAt <= Date.now()) { graves.delete(graveMatch[1]); return sendJson(res, 404, { error: 'gone' }); }
    if (g.seal) {
      const candidate = req.headers['x-passphrase'] ?? url.searchParams.get('passphrase') ?? '';
      let match = false;
      if (candidate.length > 0) {
        try {
          const candidateHash = scryptSync(candidate, g.seal.salt, 32);
          match = timingSafeEqual(candidateHash, g.seal.hash);
        } catch { /* invalid input — treat as wrong */ }
      }
      if (!match) return sendJson(res, 401, { error: 'sealed' });
    }
    graves.delete(graveMatch[1]); // one read = cremated
    return sendJson(res, 200, { body: g.body });
  }

  if (req.method === 'GET' && url.pathname === '/api/stats') {
    sweep();
    return sendJson(res, 200, { buried: graves.size });
  }

  if (req.method === 'GET') {
    const rel = url.pathname === '/' ? 'index.html' : url.pathname.replace(/^\/g\/[\w-]+$/, 'index.html');
    const file = normalize(join(PUBLIC, rel));
    if (!file.startsWith(PUBLIC)) { res.writeHead(403); return res.end('forbidden'); }
    try {
      const data = await readFile(file);
      res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream' });
      return res.end(data);
    } catch {
      res.writeHead(404); return res.end('not found');
    }
  }

  res.writeHead(405); res.end('method not allowed');
});

server.listen(PORT, () => console.log(`DeadDrop listening on http://localhost:${PORT}`));
