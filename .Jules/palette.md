## 2024-05-20 - [ARIA Hidden Dynamic Text]
**Learning:** When using aria-label on interactive elements like buttons, ensure dynamic visual text spans inside the element use aria-hidden="true" to prevent screen readers from reading visually-toggled text redundantly or clunkily.
**Action:** Always wrap visual text in aria-hidden="true" when the parent button already has a descriptive aria-label.
