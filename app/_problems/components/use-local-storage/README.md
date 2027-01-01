---
name: useLocalStorage
tier: intermediate
topics: hooks, effects, ssr, browser APIs
order: 790
---
`useLocalStorage(key, initialValue)` returns `[value, setValue]` like `useState`.

- The first render uses `initialValue` (no hydration mismatch), then it reads the stored value after mount.
- `setValue` accepts a value or an updater and writes JSON. Ignore invalid JSON, and keep working if storage throws.
- Follow changes from other tabs (`storage` event). A new `key` reads the new key.
