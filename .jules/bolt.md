## 2024-05-24 - Cached Groq Client Instance

**Learning:** SDK clients instantiated inside express request handlers cause redundant object allocations and connection overhead on every request.
**Action:** Always instantiate or lazily cache SDK clients globally (module level) to optimize backend performance.
