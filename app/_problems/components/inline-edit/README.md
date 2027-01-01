---
name: InlineEdit
tier: intermediate
topics: state, forms, focus
order: 870
---
**Viewing:** Show the text and an `Edit` button.

**Editing:** Show an input labeled `Title` with the current value, plus `Save` and `Cancel`. Focus the input and select its text.

- **Save or Enter:** Trim the text. If empty, show `Title can't be empty` with `role="alert"` and keep editing. Otherwise, if the value changed, call `onSave` with the trimmed text. Close editing.
- **Cancel or Escape:** Discard changes and close editing.
- When editing closes, return focus to `Edit`.
