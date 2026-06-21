## 2025-03-08 - Added input validation and error handling to `/api/tailor-resume`
**Vulnerability:** Missing input validation on `resumeText` and `jobDescription` (leading to potential type-confusion or injection risks) and information leakage by returning raw `error.message` to clients.
**Learning:** The Express backend route had no safety net for inputs parsed directly from `req.body` and unsafely returned internal error messages.
**Prevention:** Implement explicit type checking for all expected inputs before processing and ensure generic error messages are returned to the client while logging details strictly on the server-side.
