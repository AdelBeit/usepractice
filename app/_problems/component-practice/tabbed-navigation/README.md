---
name: TabbedNavigation
tier: beginner
topics: useState, accessibility
order: 90
---
Prop `tabbedNavigationConfig`: an array of `{ id, title, content }` (`content` is a `ReactNode`).

- One tab button per item. Clicking it shows that item's content. The first tab starts open.
- Use ARIA roles: `tablist`, `tab`, `tabpanel`, and `aria-selected`.
