# Tasks — deaddrop-core

- [x] 1. Server skeleton: HTTP server, static hosting, JSON helpers
- [x] 2. POST /api/bury with validation + TTL clamping (Req 1)
- [x] 3. GET /api/grave/:id with delete-before-respond one-time semantics (Req 2)
- [x] 4. Expiry sweeper every 30 s (Req 3)
- [x] 5. Frontend: bury form, one-time link box, grave + dust panels
- [x] 6. Smoke tests: bury -> read once -> read again is 404; expired grave is 404
- [ ] 7. Polish pass: fog/moon CSS art, tombstone empty-state illustration, copy tuning
- [ ] 8. Deploy to a public URL and record it in the README
- [ ] 9. Record the <3 min demo video (bury -> share -> dig up -> second open = dust)
