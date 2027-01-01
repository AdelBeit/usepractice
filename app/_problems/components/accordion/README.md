---
name: Accordion
tier: beginner
topics: state, accessibility, lists
order: 270
---
Props `items` (`{ id, title, content }[]`) and `multiple` (default false).

- Each header is a button with `aria-expanded` and `aria-controls`. Its panel is `role="region"` and only rendered when open.
- Without `multiple`, opening one panel closes the others.
- Use `useId` so two accordions never clash.
