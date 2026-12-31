---
name: Modal
tier: intermediate
topics: accessibility, focus, portals, effects
order: 740
---
**Closed:** Render nothing.

**Open:** Render a backdrop and dialog into `document.body` using a portal. The dialog has `role="dialog"`, `aria-modal="true"`, the children, and a `Close` button. Label it with an `<h2>` containing the title, using `useId`.

- A backdrop click or Escape calls `onClose`. Clicks inside don't.
- Move focus into the dialog on open, keep Tab inside it, and return focus to the opener on close.
- Lock body scroll while open and restore it afterward.
