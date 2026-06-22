## 2024-06-22 - Enforce Immutability of Audit Fields in Firestore
**Vulnerability:** Authenticated users could potentially overwrite immutable fields such as `userId` and `createdAt` during document update operations, enabling timestamp spoofing or data tampering.
**Learning:** Checking ownership (`isOwner`) or validating field types is insufficient to guarantee immutability. Firestore allows clients to overwrite any field unless explicitly prohibited by an equality check against the existing document's state.
**Prevention:** Always include explicit assertions matching incoming values to existing values (`request.resource.data.field == resource.data.field`) within the `update` rule for fields that must never change post-creation.
