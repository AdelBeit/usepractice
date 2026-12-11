---
name: createSelectorContext
tier: advanced
topics: context, performance, useSyncExternalStore
order: 1000
---
`createSelectorContext<T>()` returns `{ Provider, useSelector }`. Consumers pick a slice and re-render only when it changes.

- `Provider` takes `value` and `children` and saves the value (in an effect), notifying subscribers. The context holds a stable store, not the value.
- `useSelector(selector)` is built on `useSyncExternalStore`, compares with `Object.is`, and throws outside a `Provider`.
- Select primitives: a selector returning a new object each call loops forever.
