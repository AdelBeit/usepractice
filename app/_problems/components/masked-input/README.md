---
name: MaskedInput
tier: advanced
topics: controlled inputs, caret, layout effects, refs
order: 1060
---
Props `label`, `mask`, `defaultValue` (digits) and `onChange(digits)`. In `mask`, `#` is a digit and any other character is a literal that is never a digit: `#### ####`, `## / ##`, `(###) ###-####`. Also export a pure `applyMask(digits, mask)`.

- The input shows the masked text and ignores non-digits and digits past the last `#`. A literal appears only once a digit follows it: `12` shows `12`, and `123` shows `12 / 3`.
- `onChange` gets the raw digits (`"123"`) whenever they change. Pasting works.
- Typing or deleting in the middle keeps the caret beside the same digit. It must not jump to the end.
- Backspace right after a literal deletes the digit before it. Delete right before a literal deletes the digit after it.
