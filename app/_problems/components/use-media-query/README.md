---
name: useMediaQuery
tier: intermediate
topics: hooks, effects, browser APIs
order: 800
---
`useMediaQuery(query)` returns a boolean.

- It reflects `window.matchMedia(query).matches` and updates when it changes.
- `false` on the server and first render, then the real value after mount.
- A new `query` switches listeners. Unmount removes the listener.
