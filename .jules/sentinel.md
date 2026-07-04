## 2025-03-09 - Immutability Breach in Firestore Rules
**Vulnerability:** The Firestore rules failed to explicitly enforce field immutability for createdAt and userId during updates.
**Learning:** Structural validation and ownership checks do not guarantee field immutability across document updates.
**Prevention:** Always explicitly compare request.resource.data.<field> == resource.data.<field> in update rules for immutable fields.
