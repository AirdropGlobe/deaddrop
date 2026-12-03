# 🪦 DeadDrop

**Bury a secret. Share the grave. It can be dug up once — then it is gone forever.**

DeadDrop is a one-time secret-sharing app with a haunted-graveyard interface, built with **Kiro** (spec-driven development: see `.kiro/`) for the **Kiroween 2026** hackathon, *Costume Contest* category.

## How it works
1. Type a secret, pick how long it may live (10 minutes – 7 days).
2. You get a one-time link: `/g/<id>`.
3. The first person to open the link reads the secret — and the note is destroyed in the same instant. Everyone after that finds only dust.
4. Unread secrets rot away when their time is up. Nothing is written to disk; secrets exist only in server memory.

## Sealed Graves (feature spec #2, built via Kiro spec mode)
Bury a note with an optional **passphrase** and the grave is *sealed*: the server keeps only a salted scrypt hash of the passphrase, never the words themselves. Opening a sealed grave asks for the words first — a wrong guess returns `401` and does **not** consume the one-time read; only the correct passphrase reveals the secret, once, while the cremation embers rise.

## Deploy (Render free tier)
This repo ships a `render.yaml` blueprint: on [Render](https://render.com), choose **New → Blueprint**, point it at this repository, and the free web service is created with `node server.js` as the start command. No build step, no environment variables required (`PORT` is provided by Render).

## Run it
```bash
node server.js        # zero dependencies, Node >= 20
# -> http://localhost:4173
npm test              # smoke tests (node --test)
```

## Layout
- `server.js` — HTTP server + JSON API + in-memory grave store
- `public/` — the graveyard itself (vanilla HTML/CSS/JS, no build step)
- `.kiro/` — steering docs, two specs (`deaddrop-core`, `sealed-graves`) with requirements/design/tasks, and agent hooks
- `test/` — end-to-end API smoke tests

## Honest limits
DeadDrop demonstrates the one-time-read mechanic; it is not an audited security product. Secrets travel over whatever TLS the host provides and live briefly in server RAM by design.

## License
MIT — see `LICENSE`.
