# Design — deaddrop-core

## Architecture
Single Node.js process, zero dependencies. `server.js` combines:
- a JSON API (`/api/bury`, `/api/grave/:id`, `/api/stats`),
- static hosting of `public/`,
- an in-memory `Map<id, {body, expiresAt, readsLeft}>` plus a 30 s `setInterval` sweeper (unref'd so tests can exit).

## Key decisions
- **Delete-before-respond** on first read: the handler removes the entry from the Map before writing the response, so concurrent or repeated requests can never both succeed (single-threaded event loop makes the check-and-delete atomic).
- **Indistinguishable 404s**: read, expired, and nonexistent graves all return `{error:"gone"}` — the API must not leak whether a grave ever existed.
- **IDs**: 9 random bytes, base64url (12 chars, 72 bits of entropy) — brute force is infeasible and no sequential counter leaks volume.
- **No persistence**: process restart loses all graves; this is a feature for the demo and is stated in the README.
- **Frontend**: one page, three panels (bury / revealed / dust) toggled by `app.js`; `/g/<id>` is served the same page and the JS performs the one-time read via the API.

## Error handling
- Malformed JSON, empty body, oversized body (>64 KiB request, >16,000 chars secret) -> HTTP 400 with a stable error string.
- Path traversal on static files is blocked by normalizing and prefix-checking against `public/`.
