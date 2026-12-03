# Tech

- Runtime: Node.js >= 20, ES modules, **zero npm dependencies** (only `node:*` builtins) so the project runs anywhere with a single `node server.js`.
- Server: `node:http` single file (`server.js`). In-memory `Map` store with a periodic sweep for expired entries.
- IDs: `crypto.randomBytes(9).toString('base64url')` — unguessable, URL-safe.
- Frontend: vanilla HTML/CSS/JS in `public/` — no build step, no framework.
- Tests: `node --test` (built-in runner) in `test/`.
- Style: 2-space indent, single quotes in JS, JSDoc types on shared structures.
- Never add a dependency without recording the reason here first.
