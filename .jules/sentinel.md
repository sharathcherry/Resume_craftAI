## 2024-05-24 - Firestore Field Immutability
**Vulnerability:** Immutability breach in Firestore rules where 'userId' and 'createdAt' fields could be updated despite ownership checks.
**Learning:** Ownership checks and structural validation alone do not guarantee field immutability across document updates in Firestore.
**Prevention:** Explicitly compare request.resource.data.<field> == resource.data.<field> within the update rule to enforce immutability.