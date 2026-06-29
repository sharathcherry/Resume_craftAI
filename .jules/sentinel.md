## 2024-05-15 - Enforce Immutability of userId and createdAt in Firestore Rules
**Vulnerability:** The Firestore update rules allowed an authenticated owner of a resume to modify immutable fields such as `userId` and `createdAt` during an update, violating the "Immutability Breach" and "Timestamp Spoofing" invariants.
**Learning:** Checking ownership (`isOwner`) and structural validity (`isValidResume`) during an update is insufficient to prevent the modification of fields that must remain immutable across updates.
**Prevention:** Always explicitly compare `request.resource.data.<field> == resource.data.<field>` within the update rule for fields that must never change after creation.
