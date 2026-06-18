## 2026-06-18 - Immutability Breach in Firestore Rules
**Vulnerability:** The Firestore update rule checked that the user making the request owned both the new and old document, but it did not explicitly prevent the `userId` or `createdAt` fields from being modified to different values during the update.
**Learning:** Ownership checks and structural validation alone do not guarantee field immutability across document updates in Firestore.
**Prevention:** To enforce field immutability in Firestore rules (e.g., for `userId` and `createdAt`), explicitly compare `request.resource.data.<field> == resource.data.<field>` within the update rule.
