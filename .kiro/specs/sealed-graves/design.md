# Design — sealed-graves

## Server (server.js, zero dependencies)
- Grave record gains optional `seal: { salt, hash }` (hex strings).
- On bury: if `passphrase` is a non-empty string, generate `salt = randomBytes(16)`
  and `hash = scryptSync(passphrase, salt, 32)`. Store only salt+hash.
- On GET /api/grave/:id:
  - No grave / expired -> 404 as today.
  - Sealed: read candidate from `x-passphrase` header or `passphrase` query param.
    Compare with `scryptSync(candidate, salt, 32)` + `timingSafeEqual`.
    Missing/wrong -> 401 { error: 'sealed' }, grave untouched.
    Correct -> delete grave, 200 { body }.
  - Unsealed: delete + 200 as today.
- GET response for a sealed grave never includes the body before unsealing.

## Frontend (public/)
- index.html: optional passphrase input in the bury form; a hidden "seal prompt"
  panel (passphrase input + "Speak the words" button + error line) shown when the
  grave fetch returns 401.
- app.js: on grave load, if 401 -> show seal prompt; submit re-fetches with the
  `x-passphrase` header; on 200 -> reveal + ember animation; on 401 -> error text.
- style.css: `.embers` overlay animation (rising ember dots, CSS keyframes only),
  seal prompt styling consistent with the graveyard theme.

## Tests (test/smoke.test.js, node --test)
Extend the existing suite with the Req 6 flow. Keep the original 3 tests passing.
