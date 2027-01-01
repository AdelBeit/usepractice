---
name: useDebouncedCallback
tier: intermediate
topics: custom hook, timers, refs
order: 340
---
`useDebouncedCallback(fn, ms)` returns `{ run, cancel, flush }`.

- `run` calls `fn` with the latest arguments, `ms` after the last call.
- `cancel` drops a pending call. `flush` runs it now.
- Keep `run`, `cancel`, and `flush` stable across renders, including when `fn` or `ms` changes. Always call the newest `fn`. Unmount cancels pending work.
