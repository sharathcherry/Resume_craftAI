## 2025-02-27 - Firestore Immutability Breach Vulnerability
**Vulnerability:** The Firestore security rules failed to explicitly enforce immutability on sensitive properties (`userId` and `createdAt`) during `update` operations, despite ownership checks.
**Learning:** Checking `isOwner(request.resource.data.userId)` and `isOwner(resource.data.userId)` prevents cross-user access, but it does NOT guarantee the `userId` stays unmodified, nor does it protect other fields like `createdAt` from being freely edited.
**Prevention:** Always compare `request.resource.data.<field> == resource.data.<field>` in the `update` rule for any document fields that should remain strictly immutable.
