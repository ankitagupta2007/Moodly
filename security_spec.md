# MOODLY Security Specification

## 1. Data Invariants
1. Public user profiles (`/users/{userId}`) never contain email addresses or private settings; PII lives exclusively in `/users/{userId}/private/settings`.
2. Private mood boards (`visibility == 'private'`) and their `/elements/{elementId}` subcollections are strictly unreadable and unmodifiable by anyone other than the board owner (`userId == request.auth.uid`).
3. Every `BoardElement` under `/boards/{boardId}/elements/{elementId}` must match the parent board's `boardId` and belong to the authenticated parent board owner verified via `get(/databases/$(database)/documents/boards/$(boardId))`.
4. `userId` / `ownerId` and `createdAt` fields are immutable after creation; `createdAt` and `updatedAt` must equal `request.time`.
5. All string, ID, and array fields enforce strict type and size bounds (`isValidId`, bounded tags/colors arrays, bounded text/URL strings) to prevent resource exhaustion and shadow fields.
6. Every `allow list` rule enforces `resource.data` ownership or public visibility directly in Firestore rules without delegating filtering to the client.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Identity Spoofing on Board Creation**: `{ id: "b1", userId: "victim_uid", title: "Hack", visibility: "public", canvasBg: "#FAF9F6", elementCount: 0, createdAt: serverTimestamp, updatedAt: serverTimestamp }`
2. **Shadow Field Injection on Board**: `{ id: "b2", userId: "attacker", title: "Ok", visibility: "public", canvasBg: "#FAF9F6", elementCount: 0, isFeatured: true, createdAt: serverTimestamp, updatedAt: serverTimestamp }`
3. **Unverified Email Write**: Signed-in token with `email_verified: false` creating a board.
4. **Client-Forged Timestamp**: Board create with `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time`.
5. **Immutable Field Mutation**: Board update modifying `userId` or `createdAt`.
6. **Private Board Read Leak**: Non-owner calling `get` or `list` on a board where `visibility == 'private'`.
7. **Orphaned / Cross-Owner Canvas Element**: Creating `/boards/victimBoard/elements/e1` as `attacker`.
8. **ID Poisoning**: Creating a board with `id` of 200 characters or containing `/` / `$`.
9. **Unbounded Array Attack**: Creating a `ColorPalette` with 50 hex codes (`colors.size() > 8`).
10. **PII Leak Attempt**: Reading `/users/victimUid/private/settings` as another signed-in user.
11. **Value Poisoning on Update**: Updating `board.elementCount` to `"999"` (string instead of int) or negative.
12. **Blanket Query Scraping**: Querying `/favorites` or `/collections` or `/palettes` without `where('userId', '==', auth.uid)` (or reading another user's records).
