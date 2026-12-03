import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';

const PORT = 4419;
const BASE = `http://localhost:${PORT}`;
let proc;

before(async () => {
  proc = spawn('node', ['server.js'], { env: { ...process.env, PORT: String(PORT) }, stdio: 'ignore' });
  for (let i = 0; i < 50; i++) {
    try { const r = await fetch(`${BASE}/api/stats`); if (r.ok) return; } catch { /* not up yet */ }
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error('server did not start');
});

after(() => proc?.kill());

test('bury -> read once -> second read is gone', async () => {
  const bury = await fetch(`${BASE}/api/bury`, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ body: 'the butler did it', ttlMinutes: 5 }),
  });
  assert.equal(bury.status, 201);
  const { id } = await bury.json();

  const first = await fetch(`${BASE}/api/grave/${id}`);
  assert.equal(first.status, 200);
  assert.equal((await first.json()).body, 'the butler did it');

  const second = await fetch(`${BASE}/api/grave/${id}`);
  assert.equal(second.status, 404);
  assert.equal((await second.json()).error, 'gone');
});

test('empty body is rejected', async () => {
  const r = await fetch(`${BASE}/api/bury`, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ body: '   ', ttlMinutes: 5 }),
  });
  assert.equal(r.status, 400);
});

test('unknown grave is indistinguishable from a read one', async () => {
  const r = await fetch(`${BASE}/api/grave/doesnotexist`);
  assert.equal(r.status, 404);
  assert.equal((await r.json()).error, 'gone');
});
