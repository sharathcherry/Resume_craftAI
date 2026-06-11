## 2026-06-11 - Dynamic Aria Labels on Toggles
**Learning:** When building custom toggle buttons with dynamic visual states (like adding/removing skills), screen readers can redundantly read the changing text.
**Action:** Use a dynamic `aria-label` that describes the *action* (e.g., 'Add skill') and wrap the visual state characters in `<span aria-hidden="true">`.
