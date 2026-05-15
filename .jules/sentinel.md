## 2026-05-15 - [Firestore Immutability Enforcement]
**Vulnerability:** The 'resumes' collection allowed updating of immutable fields ('userId' and 'createdAt') due to missing immutability checks in the 'update' rules.
**Learning:** Firestore 'update' rules only inherently validate the final merged state of a document; explicit checks ('request.resource.data.field == resource.data.field') are required to prevent modification of fields that shouldn't change after creation.
**Prevention:** Include explicit immutability checks ('request.resource.data.field == resource.data.field') for critical fields (like ownership identifiers and creation timestamps) in Firestore update rules alongside standard schema validation.
