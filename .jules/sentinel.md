## 2024-06-16 - Enforce Field Immutability in Firestore

**Vulnerability:** The Firestore update rule allowed changing the `createdAt` and `userId` fields of an existing resume document because the rule only verified ownership and schema structure without explicitly checking if those specific fields changed during an update.
**Learning:** Ownership checks (`isOwner(resource.data.userId) && isOwner(request.resource.data.userId)`) and structural validation do not guarantee field immutability across document updates.
**Prevention:** To enforce field immutability in Firestore rules, explicitly compare `request.resource.data.<field> == resource.data.<field>` within the update rule.
