---
name: CharCounter
tier: beginner
topics: forms, derived state
order: 290
---
Props `limit` (80) and `onSend`.

- Show a textarea labeled `Message`, a counter of remaining characters like `12 / 80`, and a `Send` button. Never block typing.
- Within 10 characters of the limit, show `7 characters left`. Over the limit, let the counter go negative and show `3 characters over the limit`.
- Disable `Send` when the message is empty, blank, or over the limit. Otherwise, it calls `onSend` and clears the textarea.
