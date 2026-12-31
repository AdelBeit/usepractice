---
name: usePrevious
tier: intermediate
topics: useState, derived state, custom hook
order: 560
---
Hook `usePrevious(value)` returns what `value` was before it last changed.

- It returns `undefined` until `value` changes.
- Re-rendering with the same `value` keeps the result.
- Do not use refs or effects.

```ts
const previousPrice = usePrevious(price); // price goes 10, 12, 12: undefined, 10, 10
```
