---
name: CharCounter
tier: beginner
topics: forms, derived state
order: 290
---
Props `limit` (80) and `onSend`.

- A textarea labeled `Message`, a counter like `12 / 80`, and a `Send` button.
- Never block typing. Over the limit: the counter goes negative and `3 characters over the limit` shows. Within 10: `7 characters left`.
- `Send` is disabled when empty, blank or over the limit. It calls `onSend` and clears the textarea.
