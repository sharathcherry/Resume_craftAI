## 2025-02-28 - Information Leakage in Firestore Error Handling
**Vulnerability:** The `handleFirestoreError` function was throwing JSON stringified errors containing internal Firebase paths and detailed error messages, potentially exposing sensitive database structure to the client UI.
**Learning:** Detailed backend errors should be logged internally but never directly passed to the frontend to adhere to the principle of failing securely.
**Prevention:** Ensure global or shared error handling functions throw generic, safe error messages while logging the verbose details via `console.error` or a dedicated logger.
