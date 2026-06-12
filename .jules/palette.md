## 2026-06-12 - Adding ARIA labels to icon-only buttons
**Learning:** Icon-only buttons using Lucide icons in this app lack proper screen reader context. By default, Lucide icons do not provide accessible names.
**Action:** Always add `aria-label` to the button element and `aria-hidden="true"` to the Lucide icon component to hide the visual element from screen readers.
