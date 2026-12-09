# CAREERFIT AI Security Specification

## Data Invariants
1. **Strict Ownership**: Every document in `users/{userId}`, `analyses/{analysisId}`, and `coverLetters/{coverLetterId}` belongs to a single verified Firebase Auth user (`request.auth.uid`). No cross-user reads, list scraping, updates, or deletes are permitted.
2. **Email Verification Gate**: Standard writes require `request.auth.token.email_verified == true`.
3. **Immutable Ownership & Timestamps**: `ownerId`, `uid`, and `createdAt` cannot be modified after creation. `createdAt` and `updatedAt` must equal `request.time`.
4. **Strict Payload Boundaries**: Every string and array enforces `.size()` limits synchronized with `firebase-blueprint.json` and `src/lib/validation.ts`. Unknown or shadow fields are blocked via `hasOnly()`.

## Adversarial Test Cases ("Dirty Dozen" Payloads)
1. Unauthenticated read on `/analyses/{id}` -> `PERMISSION_DENIED`.
2. Authenticated User B reading User A's `/analyses/{id}` -> `PERMISSION_DENIED`.
3. Authenticated User B listing `/analyses` without `where('ownerId', '==', uid)` -> `PERMISSION_DENIED`.
4. Creating an analysis with `ownerId: "victim-uid"` -> `PERMISSION_DENIED`.
5. Creating an analysis with unverified email (`email_verified: false`) -> `PERMISSION_DENIED`.
6. Creating an analysis with an extra shadow field (`isAdmin: true`) -> `PERMISSION_DENIED`.
7. Creating an analysis with a forged client `createdAt` timestamp not equal to `request.time` -> `PERMISSION_DENIED`.
8. Creating an analysis with `matchScore: 150` or `matchScore: -5` -> `PERMISSION_DENIED`.
9. Creating a document with an invalid 1KB ID (`../../../etc`) -> `PERMISSION_DENIED`.
10. Updating `analyses/{id}` `ownerId` or `createdAt` -> `PERMISSION_DENIED`.
11. Reading another user's `/users/{otherUserId}` PII document -> `PERMISSION_DENIED`.
12. Creating a `/coverLetters/{id}` with `tone: "hacker"` or oversized `coverLetter` (> 12,000 chars) -> `PERMISSION_DENIED`.
