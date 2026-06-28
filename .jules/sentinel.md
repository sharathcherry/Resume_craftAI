## 2024-05-24 - Enforcing Field Immutability in Firestore Rules
**Vulnerability:** Ownership checks alone in Firestore rules do not prevent users from modifying protected fields like `userId` or `createdAt` during an update.
**Learning:** To guarantee field immutability across document updates, explicitly compare `request.resource.data.<field> == resource.data.<field>` within the update rule.
**Prevention:** Always include explicit equality checks for immutable fields in Firestore update rules alongside structural validation and ownership checks.
