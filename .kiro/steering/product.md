# Product: DeadDrop

DeadDrop is a one-time secret-sharing web app dressed as a haunted graveyard.

- A user "buries" a text secret and receives a one-time link (`/g/<id>`).
- The first successful open of the link reveals the secret and permanently destroys it ("cremation"). Every later open shows the "dust" state.
- Secrets also "rot": each has a TTL (10 minutes – 7 days) after which it is deleted unread.
- Nothing is persisted to disk; secrets live in server memory only. There are no accounts and no logs of secret content.

Voice: playful-gothic. UI copy uses graveyard metaphors (bury, dig up, rot, dust) but stays clear about what actually happens to the data.

Non-goals: file sharing, multi-read links, password-protected notes, accounts, encryption-at-rest claims (v1 is a demo of the one-time-read mechanic, not a security product).
