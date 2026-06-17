## 2026-06-17 - [Firestore Field Immutability]
**Vulnerability:** Ownership checks alone in `firestore.rules` do not prevent fields from being updated.
**Learning:** Even if `request.resource.data.userId` and `resource.data.userId` both belong to the owner, they must strictly match each other to enforce immutability, preventing ownership transfer or timestamp tampering.
**Prevention:** Explicitly compare `request.resource.data.<field> == resource.data.<field>` within the update rule.
