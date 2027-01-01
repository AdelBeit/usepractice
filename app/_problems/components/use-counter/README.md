---
name: useCounter
tier: intermediate
topics: useState, custom hook
order: 570
---
Hook `useCounter(initialValue = 0, options?)`, with `options` `{ min?, max? }`.

- Returns `[count, { increment, decrement, set, reset }]`.
- `increment` and `decrement` change it by 1, `set` sets a value, `reset` returns to `initialValue`.
- The count is always clamped to `min` and `max`: the initial value, `set` and `reset` included.
