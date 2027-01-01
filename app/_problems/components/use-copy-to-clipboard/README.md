---
name: useCopyToClipboard
tier: intermediate
topics: hooks, async, timers
order: 810
---
`useCopyToClipboard(resetMs = 2000)` returns `{ copied, error, copy }`.

- `copy(text)` writes to `navigator.clipboard`. On success `copied` is true for `resetMs`. Copying again restarts the countdown.
- On failure `copied` is false and `error` is set. A later success clears it.
- Unmount clears the timer. `copy` has a stable identity.
