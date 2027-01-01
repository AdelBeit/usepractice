---
name: useQueue
tier: intermediate
topics: custom hook, state, immutability
order: 360
---
`useQueue(initial?)` returns `{ items, size, first, add, take, clear }`.

- `add(...items)` appends. `take()` removes and returns the first item, or `undefined`.
- `clear()` empties it. `size` and `first` are derived. Never mutate `items`.
