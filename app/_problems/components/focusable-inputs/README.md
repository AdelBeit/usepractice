---
name: FocusableInputs
tier: intermediate
topics: useState, accessibility
order: 650
---
A dynamic list of inputs with focus management.

- A `+` button at the bottom adds an input labeled `Input #1`, `Input #2`, and so on. The number keeps counting up. The new input gets focus.
- Each input has a `-` button that removes it. Focus goes to the next input, or the previous one if it was the last. With none left, nothing is focused.
- Don't use `ref`. Manage focus with DOM queries.
