## 2024-06-24 - Unnecessary Re-renders from State Updates during Typing
**Learning:** In the React frontend, updating the `tailoredResume` state on every keystroke in the `ResumePreview` form triggers full tree re-renders, causing input lag. Expensive operations in `ResumePreview` (like filtering, some, map operations on lists inside render) are running on every render.
**Action:** Memoize expensive calculations such as checking for selected or found skills using `useMemo` to prevent input lag. Also consider wrapping components in `React.memo` or optimizing the state updates if possible.
