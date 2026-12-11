---
name: InlineEdit
tier: intermediate
topics: state, forms, focus
order: 870
---
Props `value` and `onSave`.

- View: the text and an `Edit` button. Edit: an input labeled `Title` (focused, text selected) with `Save` and `Cancel`.
- Enter or `Save` saves the trimmed text. Escape or `Cancel` discards. Empty shows `Title can't be empty` (`role="alert"`) and stays.
- An unchanged value just closes without `onSave`. Focus returns to `Edit`.
