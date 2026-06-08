## 2024-05-24 - Immutability Breach via Overly Permissive Firestore Update Rule
**Vulnerability:** The `update` rule in `firestore.rules` for the `resumes` collection only verified ownership and basic schema, allowing a user to update the `userId` or `createdAt` fields on existing documents, violating core data invariants.
**Learning:** Ownership checks (`isOwner`) and structural validation (`isValidResume`) during `update` operations do not implicitly protect against field mutation. `request.resource.data` represents the full document after the update, including mutated fields.
**Prevention:** To enforce field immutability in Firestore rules, explicitly compare the incoming value against the existing value: `request.resource.data.<field> == resource.data.<field>`.
