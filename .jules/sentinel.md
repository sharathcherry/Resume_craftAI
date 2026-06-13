## 2025-03-09 - [Data Immutability Breach]
**Vulnerability:** Users could maliciously alter the `userId` or `createdAt` fields of an existing resume during an update operation, violating data immutability constraints.
**Learning:** Checking ownership (`isOwner`) and structural validity (`isValidResume`) in Firestore rules is insufficient to prevent field modification. The database doesn't inherently lock fields based on initial creation data without explicit rules.
**Prevention:** Always explicitly compare the incoming data with the existing data (`request.resource.data.<field> == resource.data.<field>`) within the `update` rule for fields that must remain immutable after creation.
