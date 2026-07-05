## 2024-07-05 - Missing aria-labels on icon-only buttons
**Learning:** Found several icon-only buttons across the application (e.g. ModeToggle, Delete resume, Log out, Edit) that lack accessible names, making them difficult for screen reader users to understand.
**Action:** Always add `aria-label` to buttons that only contain icons to ensure their purpose is communicated to assistive technologies.
