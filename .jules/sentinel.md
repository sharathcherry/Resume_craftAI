## 2024-05-25 - [Immutability Breach in Firestore Rules]
**Vulnerability:** The `update` rule in `firestore.rules` verified the user was the owner of the document but did not prevent the mutation of the `userId` or `createdAt` fields during the update process.
**Learning:** Firestore security rules must explicitly assert that immutable fields remain unchanged (`request.resource.data.field == resource.data.field`), as standard ownership checks do not implicitly lock the structure or immutability of specific fields within the payload.
**Prevention:** Always verify field-level immutability for critical fields like IDs and timestamps in Firestore `update` rules.
