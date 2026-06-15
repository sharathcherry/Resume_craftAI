## 2024-10-24 - Immutability Breach in Firestore Rules
**Vulnerability:** The Firestore update rule for the resumes collection checked ownership and validity but did not explicitly prevent the `userId` and `createdAt` fields from being modified during an update.
**Learning:** In Firestore rules, ownership checks (`isOwner()`) and structural validation (`isValidResume()`) alone do not guarantee field immutability across document updates. A user could theoretically reassign their document to another user or alter the creation timestamp.
**Prevention:** To enforce field immutability, explicitly compare `request.resource.data.<field> == resource.data.<field>` within the update rule.
