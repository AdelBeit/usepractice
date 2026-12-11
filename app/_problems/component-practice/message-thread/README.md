---
name: MessageThread
tier: intermediate
topics: useOptimistic, async, error handling
order: 400
---
Use `useOptimistic` and `sendMessage(text)` from `../_lib/mock-api`.

- A message list, and a form with an input named `message` (label `Message`) and a `Send` button. Ignore blank messages.
- A new message shows at once with ` (sending...)` in a muted style. On success the suffix goes.
- On failure it disappears and `Message failed to send` shows.
