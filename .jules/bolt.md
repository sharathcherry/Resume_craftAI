## 2024-06-15 - Cached Groq SDK Client globally
**Learning:** SDK clients initialized within request handlers in `express` routes can cause significant performance overhead by redundantly allocating memory and creating network connections on every request, especially under high concurrency.
**Action:** Always lazily instantiate or globally cache SDK clients (like Groq) outside of request handlers when API keys are static.
