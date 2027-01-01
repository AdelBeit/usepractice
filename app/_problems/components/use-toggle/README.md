---
name: useToggle
tier: intermediate
topics: useState, custom hook
order: 540
---
Hook `useToggle(options)`. The first option is the default.

- Returns `[value, toggle]`.
- `toggle()` moves to the next option and wraps to the first after the last.

```ts
const [theme, toggle] = useToggle(["light", "dark"]);
```
