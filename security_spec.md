# Security Specification for ResumeCraft AI

## Data Invariants
- A resume must always belong to a specific user (`userId`).
- A user can only access (read/write) their own resumes.
- User emails in the `personalInfo` might differ from account email, but we enforce `userId` check.
- Timestamps must be server-generated.

## The Dirty Dozen Payloads
1. **Identity Spoofing**: Attempt to create a resume with someone else's `userId`.
2. **PII Leak**: Authenticated user attempts to 'get' another user's resume by ID.
3. **Blanket Query**: Authenticated user attempts to list all resumes without filtering by `userId`.
4. **Invalid Structure**: Resume with missing required fields like `summary`.
5. **Ghost Field**: Adding an `isAdmin: true` field to a resume document.
6. **Malicious ID**: Creating a resume with an ID that is a 1MB string.
7. **Size Attack**: Resume with a 10MB summary string.
8. **Immutability Breach**: Updating the `userId` or `createdAt` of an existing resume.
9. **Role Escalation**: Attempting to write to a hypothetical `admins` collection.
10. **State Poisoning**: Injecting HTML/Script into resume fields.
11. **Orphaned Record**: Referencing a project that doesn't exist (if relations were defined).
12. **Timestamp Spoofing**: Setting `createdAt` to a future date in the payload.

## Test Runner (Conceptual)
All tests should verify `PERMISSION_DENIED` for unauthorized cross-user access or invalid schemas.
