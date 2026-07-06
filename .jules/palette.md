## 2024-07-06 - Missing ARIA labels on Icon-only buttons
**Learning:** Found multiple instances of icon-only buttons missing aria-labels (e.g., Logout, Delete resume) in this app's components, causing screen readers to not announce the button's purpose properly.
**Action:** When adding new icon-only buttons, always ensure an `aria-label` attribute is added to provide accessible names for screen readers.
