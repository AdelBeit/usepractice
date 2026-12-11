---
name: DropdownMenu
tier: intermediate
topics: accessibility, keyboard, focus
order: 890
---
Props `label` and `items` (`{ label, onSelect }[]`). Follow the ARIA menu button pattern.

- A button with `aria-haspopup="menu"` and `aria-expanded`. The menu is `role="menu"` of `role="menuitem"` buttons, not rendered when closed.
- Opening focuses the first item (ArrowUp opens on the last). Arrows move focus (wrapping), Home and End jump.
- Escape, Tab, an outside click or choosing an item closes it. Focus returns to the button.
