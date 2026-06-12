## 2024-06-12 - Firestore Immutability Bypass
**Vulnerability:** Users could potentially modify their own `userId` or `createdAt` fields during a resume update because the `update` rule only checked ownership and schema validity.
**Learning:** Ownership checks (`isOwner`) and structural validation (`isValidResume`) do not guarantee field immutability across document updates in Firestore.
**Prevention:** Explicitly compare `request.resource.data.<field> == resource.data.<field>` within the update rule to enforce field immutability.
