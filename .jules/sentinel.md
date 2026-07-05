## 2024-05-24 - Enforcing Field Immutability in Firestore Rules
**Vulnerability:** Ownership checks and structural validation alone do not guarantee field immutability across document updates, allowing malicious updates to fields like userId and createdAt.
**Learning:** To enforce field immutability in Firestore rules (e.g., for userId and createdAt), explicitly compare request.resource.data.<field> == resource.data.<field> within the update rule.
**Prevention:** Always include explicit equality checks between request.resource.data and resource.data for fields that should not be changed after creation.
