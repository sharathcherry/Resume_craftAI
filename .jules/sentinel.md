## 2024-05-24 - Immutability Breach Vulnerability
**Vulnerability:** The Firestore update rule permitted changes to immutable fields like `userId` and `createdAt`.
**Learning:** Structural validation (e.g., `isValidResume`) and ownership checks (`isOwner`) do not inherently prevent immutable fields from being modified across document updates.
**Prevention:** Explicitly compare `request.resource.data.<field> == resource.data.<field>` within the update rule to enforce field immutability across document updates.
