---
name: Combobox
tier: intermediate
topics: accessibility, keyboard, forms
order: 760
---
Props `label` and `options` (strings). Follow the ARIA combobox pattern.

- An input with a visible label, `role="combobox"`, `aria-expanded`, `aria-controls`, `aria-autocomplete="list"` and `aria-activedescendant`. A `<ul role="listbox">` of `role="option"` items while open.
- Typing filters (case-insensitive contains). No match shows `No results`.
- ArrowUp and ArrowDown move the highlight (wrapping). Enter or a click picks it. Escape or blur closes. Focus stays in the input.
