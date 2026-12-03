# Requirements — sealed-graves (feature spec #2)

DeadDrop core lets anyone holding a link read a note once. Sealed Graves adds an
optional passphrase: a grave can be *sealed* at burial time, and only a visitor who
speaks the passphrase may dig it up.

## Req 1 — Seal at burial
WHEN a client POSTs /api/bury with a non-empty `passphrase` field
THEN the server SHALL store the grave as sealed, keeping only a salted scrypt hash
of the passphrase (node:crypto), never the passphrase itself.

## Req 2 — A sealed grave refuses strangers
WHEN a client GETs /api/grave/:id for a sealed grave without a passphrase, or with
an incorrect one
THEN the server SHALL respond 401 { "error": "sealed" } and SHALL NOT consume the
grave's single read (the grave remains buried).

## Req 3 — The right words open the grave, once
WHEN a client GETs /api/grave/:id for a sealed grave with the correct passphrase
(supplied via the `x-passphrase` header or `passphrase` query parameter)
THEN the server SHALL respond 200 with the body and cremate the grave, exactly as
an unsealed read does.

## Req 4 — Unsealed graves are unchanged
WHEN a grave was buried without a passphrase
THEN GET /api/grave/:id SHALL behave exactly as in the deaddrop-core spec.

## Req 5 — The ritual in the UI
- The bury form SHALL offer an optional passphrase field ("Seal it with a passphrase").
- Opening a sealed grave SHALL show a seal prompt instead of the secret; a wrong
  passphrase shows "The seal holds. Wrong words." and leaves the grave buried; the
  correct passphrase reveals the secret.
- On reveal, the UI SHALL play a short "cremation" ember animation over the grave
  panel before/while showing the secret — the note is burning as you read it.

## Req 6 — Proof
Automated tests SHALL cover: sealed bury -> read without passphrase is 401 and the
grave survives -> read with wrong passphrase is 401 and the grave survives -> read
with the correct passphrase is 200 -> a further read is 404.
