## 2026-05-30 - Cached Groq Client
**Learning:** Redundant API client instantiations on every request cause unnecessary allocations and memory overhead. Lazily caching the client at the module level prevents this.
**Action:** Lazily cached the `Groq` client in `server.ts` outside of the `/api/tailor-resume` request handler.
