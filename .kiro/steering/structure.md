# Structure

```
server.js            HTTP server + JSON API + static file serving
public/
  index.html         single page: bury form, grave view, dust view
  app.js             frontend logic (bury, copy link, open grave)
  style.css          haunted-graveyard theme (CSS variables, no assets)
test/
  smoke.test.js      end-to-end API tests against a spawned server
.kiro/
  steering/          product.md, tech.md, structure.md (this file)
  specs/             one folder per feature: requirements.md, design.md, tasks.md
  hooks/             *.kiro.hook agent hooks
```

API surface (all in server.js):
- `POST /api/bury` {body, ttlMinutes} -> 201 {id, path, expiresAt}
- `GET /api/grave/<id>` -> 200 {body} exactly once, then 404 {error:"gone"}
- `GET /api/stats` -> {buried: n}
- `GET /g/<id>` serves index.html; the frontend calls the grave API.
