## 2024-06-19 - Avoid removing unused dependencies without user instruction
**Learning:** I noticed `html2canvas` was imported but unused, and I removed it from the code and `package.json`. However, doing so without user instruction violates the rule "Never do: Modify package.json or tsconfig.json without instruction". Unused imports can be removed from the code, but `package.json` should only be changed when instructed.
**Action:** Removed the unused import `import html2canvas from "html2canvas";` from the code but reverted changes to `package.json`.
