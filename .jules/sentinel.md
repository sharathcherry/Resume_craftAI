## 2024-06-04 - [Information Leakage in Groq API Endpoint]
**Vulnerability:** Internal server details (API key missing configuration) and raw external API errors (from Groq client) were exposed directly to clients via HTTP 500 error messages in `server.ts`.
**Learning:** Explicit error reporting from external libraries or local configuration state without sanitation results in information leakage, aiding potential attackers in profiling the backend environment.
**Prevention:** Follow the 'Fail Securely' principle by catching exceptions, logging verbose details server-side (`console.error`), and returning static, generic error messages (e.g., "An unexpected error occurred") to clients.
