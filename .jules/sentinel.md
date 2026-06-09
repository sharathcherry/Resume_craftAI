## 2025-02-27 - Fix Immutability Breach in Firestore Rules
**Vulnerability:** A malicious user could update their own resume's `userId` or `createdAt` fields because the `update` rule in `firestore.rules` only checked for ownership and schema validity, but did not enforce field immutability.
**Learning:** In Firestore rules, ownership checks (`request.auth.uid == resource.data.userId`) and structural validation do not automatically prevent a user from changing specific fields during an update if the document remains "valid".
**Prevention:** To enforce field immutability, explicitly compare `request.resource.data.<field> == resource.data.<field>` within the update rule.
