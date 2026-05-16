## 2024-05-18 - Missing ARIA states on custom skill badges
**Learning:** Custom interactive elements (like the skill badges in ResumePreview) used as toggles often lack standard button semantics. While they function as buttons to sighted users, screen readers don't announce their toggle state without explicit `aria-pressed` and an `aria-label` identifying the action and item.
**Action:** Always verify that interactive custom badges or chips used as toggles include `aria-pressed={isActive}` and clear `aria-label` attributes to communicate their state and function to assistive technologies.
