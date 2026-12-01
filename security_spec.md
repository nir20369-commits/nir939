# Firestore Security Architecture Specification

## Phase 0: Data Invariants & Access Model
1. **Default-Deny Catch-All**: Every path not explicitly matched is denied (`allow read, write: if false`).
2. **Strict Ownership & PII Isolation**: `/users/{userId}` stores account PII (`email`, `displayName`, `photoURL`) and is strictly readable and writable ONLY by `request.auth.uid == userId` (`list` disabled completely).
3. **Master Gate Relational Sync**: All subcollections under `/users/{userId}` (`progress`, `settings`, `artworks`, `cakes`) verify the existence of `/users/$(userId)` via `exists(...)` and validate strict UID equality (`userId == request.auth.uid`).
4. **Email Verification Enforcement**: Every write operation enforces `request.auth.token.email_verified == true`.
5. **Immutable Audit & Ownership Fields**: `uid`, `userId`, `id`, and `createdAt` cannot be modified after creation. `createdAt == request.time` on create; `updatedAt == request.time` on create and update.
6. **Bounded Arrays & Strings (Denial-of-Wallet Guard)**: Every string has an explicit `.size()` bound, every array has a `.size() <= MAX` bound + index-0 type check, and `isValidId()` rejects path IDs outside `^[a-zA-Z0-9_\-]+$` (max 128 chars).

## Phase 0: The "Dirty Dozen" Adversarial Payloads (Expected: `PERMISSION_DENIED`)
1. **Unauthenticated Read/Write**: Read or write `/users/alice/progress/state` with `auth == null`.
2. **Cross-Tenant Read/Write**: User `bob` (`uid: "bob"`) attempts `get`/`update` on `/users/alice/artworks/art_1`.
3. **Cross-Tenant Query Scrape**: User `bob` attempts `list` on `/users/alice/artworks` without UID match.
4. **Shadow/Ghost Field Injection on Create**: Create `/users/alice/settings/preferences` containing extra key `isAdmin: true` or `role: "superadmin"`.
5. **Shadow Update Attack**: Update `/users/alice/progress/state` adding unpermitted field `vipBypass: true`.
6. **Identity Spoofing**: User `bob` creates `/users/bob/artworks/art_1` with `userId: "alice"`.
7. **Immutable Field Mutation**: Update `/users/alice` changing `uid` or `createdAt` or `email`.
8. **Timestamp Forgery**: Create `/users/alice/cakes/cake_1` with client-forged `createdAt` not equal to `request.time`.
9. **Path Variable Poisoning**: Write `/users/alice/artworks/..%2Fadmin..` or 300-char ID string violating `isValidId()`.
10. **Oversized Payload / Denial-of-Wallet**: Write `SavedArtwork` with `dataUrl` > 750,000 bytes or `title` > 120 chars.
11. **Array Type / Bound Poisoning**: Write `UserProgress` with `abcLettersMastered.size() == 50` (> 26) or element `[0]` as a number (`123`) instead of string.
12. **Unverified Email Spoofing**: Authenticated token with `email_verified: false` attempts write on `/users/alice`.
