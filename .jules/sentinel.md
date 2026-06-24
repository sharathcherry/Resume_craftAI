## 2025-02-28 - Firestore Field Immutability Breach
**Vulnerability:** Ownership checks alone (`isOwner(resource.data.userId) && isOwner(request.resource.data.userId)`) do not prevent an authenticated owner from maliciously updating critical immutable fields like `createdAt` or `userId` (if they update to their own ID, though less impactful, still technically mutable). The main issue is `createdAt` mutation.
**Learning:** When using Firestore rules, schema validation (`isValidResume`) and ownership checks do not guarantee field immutability across document updates.
**Prevention:** To enforce field immutability, explicit equivalence checks (e.g., `request.resource.data.createdAt == resource.data.createdAt`) must be added to the `allow update` rule block.
