# Requirements — deaddrop-core

## Introduction
DeadDrop lets a user share one text secret through a link that works exactly once and self-destructs on first read or on expiry.

## Requirements

### Requirement 1: Bury a secret
**User story:** As a sender, I want to submit a text secret and receive a shareable link, so that I can pass the secret to one recipient.

Acceptance criteria (EARS):
1. WHEN a client submits a non-empty body of at most 16,000 characters with a TTL between 1 minute and 7 days, THE SYSTEM SHALL store the secret and return HTTP 201 with an unguessable URL-safe id.
2. IF the body is empty or exceeds 16,000 characters, THEN THE SYSTEM SHALL reject the request with HTTP 400 and SHALL NOT store anything.
3. THE SYSTEM SHALL clamp out-of-range TTL values into the range [1 minute, 7 days].

### Requirement 2: One-time reveal
**User story:** As a recipient, I want the link to reveal the secret to me and to no one after me.

Acceptance criteria:
1. WHEN a client requests an existing, unexpired grave for the first time, THE SYSTEM SHALL return the secret body with HTTP 200 and SHALL delete the secret before responding.
2. WHEN a client requests a grave that was already read, expired, or never existed, THE SYSTEM SHALL return HTTP 404 with error "gone" and SHALL NOT distinguish between those cases.

### Requirement 3: Rot (expiry)
**User story:** As a sender, I want unread secrets to disappear after their TTL.

Acceptance criteria:
1. WHEN a secret's expiry time passes, THE SYSTEM SHALL delete it without it ever having been readable again.
2. WHILE the server runs, THE SYSTEM SHALL sweep expired secrets at least every 30 seconds.

### Requirement 4: No persistence
1. THE SYSTEM SHALL keep secrets only in process memory and SHALL NOT write secret content to disk or logs.
