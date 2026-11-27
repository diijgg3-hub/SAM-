# Security Specification & Payload-First TDD (`Qaimati`)

## 1. Data Invariants
1. **Single Restaurant Per Owner**: An authenticated user (`request.auth.uid`) can own at most one document in `/owners/{uid}` and one matching document in `/restaurants/{slug}`, linked atomically via `existsAfter` / `getAfter`.
2. **Slug Ownership & Immutability**: A restaurant document ID `{slug}` must match `^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$`. Once created, `ownerUid` and `createdAt` are immutable, and no other user can overwrite or delete an existing slug.
3. **Contact Presence Guarantee**: Every restaurant must have all 5 contact keys (`phone`, `instagram`, `telegram`, `facebook`, `tiktok`) as validated strings, and at least one of them must be non-empty.
4. **Master Gate Menu Items**: Subcollection writes under `/restaurants/{slug}/items/{itemId}` require reading the parent `/restaurants/{slug}` document and confirming `ownerUid == request.auth.uid`.
5. **Unpublished Isolation**: Unpublished restaurants (`published == false`) and their menu items are readable ONLY by their owner (`ownerUid == request.auth.uid`), never by anonymous or other signed-in users.
6. **Zero Unknown Fields & Size Bounds**: Every document enforces exact key allowlists (`hasAll` + `hasOnly` on create, `affectedKeys().hasOnly(...)` on update) and strict `.size()` limits on all strings, including base64 JPEG images (`<= 145000` chars).

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated Create**: Anonymous user attempts `setDoc(/restaurants/al-rasheed, ...)` -> `PERMISSION_DENIED`.
2. **Identity Spoofing**: User A (`uid: "userA"`) attempts to create `/restaurants/fake-shop` with `ownerUid: "userB"` -> `PERMISSION_DENIED`.
3. **Second Restaurant Creation**: User A already has `/owners/userA` and attempts to create `/restaurants/second-shop` -> `PERMISSION_DENIED`.
4. **Slug Overwrite Hijack**: User B attempts to `setDoc` or `updateDoc` on `/restaurants/user-a-shop` -> `PERMISSION_DENIED`.
5. **Shadow / Ghost Field Injection**: Owner updates `/restaurants/user-a-shop` with extra key `isVerified: true` -> `PERMISSION_DENIED`.
6. **All Empty Contacts**: Owner attempts to save restaurant with `contact: { phone: "", instagram: "", telegram: "", facebook: "", tiktok: "" }` -> `PERMISSION_DENIED`.
7. **Invalid Currency**: Owner attempts to save `currency: "EUR"` -> `PERMISSION_DENIED`.
8. **Invalid Phone Format / XSS**: Owner attempts `contact.phone: "<script>alert(1)</script>"` -> `PERMISSION_DENIED`.
9. **Client Timestamp Forgery**: Owner attempts to set `createdAt` to a past timestamp instead of `request.time` -> `PERMISSION_DENIED`.
10. **Unpublished Data Leak**: User B or anonymous user attempts `get` or `list` on an unpublished restaurant or its `/items` -> `PERMISSION_DENIED`.
11. **Oversized Image / Resource Exhaustion**: Owner attempts to write a 500KB base64 payload into `item.image` -> `PERMISSION_DENIED`.
12. **Unverified Email Write**: Authenticated token with `email_verified: false` attempts to write to `/restaurants/{slug}` or `/items/{itemId}` -> `PERMISSION_DENIED`.
