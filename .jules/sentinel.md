## 2024-05-24 - Firestore Immutability Breach
**Vulnerability:** Missing field immutability checks in Firestore rules allowed updating `userId` and `createdAt`.
**Learning:** Ownership checks (`isOwner`) and structural validation alone do not guarantee field immutability across document updates.
**Prevention:** Explicitly compare `request.resource.data.<field> == resource.data.<field>` within the update rule to enforce field immutability.
