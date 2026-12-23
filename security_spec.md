# Security Spec — Gausia Mobile Servicing

## Data Invariants
1. Customer PII (`customerName`, `customerPhone`, `imeiOrSerial`) lives ONLY inside `/tickets/{ticketId}` and is strictly restricted to verified admins.
2. Public status lookup uses `/publicTickets/{ticketCode}` with NO PII and `allow get` only (no public `list` scraping).
3. All course lessons, services, and shop settings (`facebookUrl`, `phone`, `address`) are publicly readable, and writable ONLY by verified admins.
4. Every write enforces strict schema validation (`hasAll` + `hasOnly`), string length bounds, ID format regex, and server timestamp integrity (`request.time`).
5. Admin access requires `request.auth != null && request.auth.token.email_verified == true` and either matching the bootstrapped owner email (`mda719726@gmail.com`) or existing in `/admins/{uid}`.

## Dirty Dozen Attack Payloads (Must Return PERMISSION_DENIED)
1. Unauthenticated read/list of `/tickets`.
2. Unauthenticated list of `/publicTickets`.
3. Non-admin authenticated user writing to `/settings/shop` to hijack `facebookUrl`.
4. Spoofed admin email with `email_verified: false` reading `/tickets`.
5. Shadow field injection (`isAdmin: true`) inside `/tickets` create.
6. Creating a `/publicTickets` doc with an oversized `ticketCode` (> 20 chars) or junk characters.
7. Non-admin updating `/courses/{lessonId}`.
8. Creating `/parts` with negative `quantity` or non-numeric `buyPrice`.
9. Client forging `createdAt` timestamp instead of `serverTimestamp()`.
10. Updating `createdAt` or `ownerUid` (immutable fields) on `/tickets`.
11. Unauthenticated user deleting a `/services` item.
12. Creating `/admins/{uid}` directly from a non-admin account (privilege escalation).
