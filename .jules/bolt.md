## 2024-06-21 - [O(n^2) nested loop in ResumePreview skills check]
**Learning:** Found a performance bottleneck where each missing/found keyword iterates over all skills to check for selection state. By converting the skills array into a Set of lowercased skills using `useMemo`, we can reduce this from O(N * M) to O(N + M) complexity, providing O(1) lookups for the isSelected check.
**Action:** Always look for O(n^2) array operations in render loops like `.map` containing `.some` or `.find`. Convert the inner array to a Set for O(1) lookups.
