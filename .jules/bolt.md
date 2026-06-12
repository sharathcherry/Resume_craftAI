## 2024-06-12 - Groq SDK Client Instantiation Overhead
**Learning:** Instantiating external SDK clients (like `Groq`) inside the request handler of an API route (`/api/tailor-resume`) introduces unnecessary allocation overhead, GC pressure, and connection setup time on every single request.
**Action:** When implementing external APIs or database clients in a server context, lazily cache the client instance at the module or server level so that it is reused across incoming requests.
