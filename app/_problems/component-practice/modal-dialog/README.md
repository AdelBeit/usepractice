---
name: Modal
tier: intermediate
topics: accessibility, focus, portals, effects
order: 740
---
Props `open`, `onClose`, `title` and `children`.

- Closed renders nothing. Open renders into `document.body` (a portal): a backdrop, and a `role="dialog"` `aria-modal="true"` box labeled by an `<h2>` of the title (`useId`) with the children and a `Close` button.
- A backdrop click or Escape calls `onClose`. Clicks inside don't.
- Focus moves in on open, Tab stays inside, and focus returns to the opener on close.
- Lock body scroll while open and restore it after.
