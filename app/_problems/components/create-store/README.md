---
name: createStore
tier: advanced
topics: external store, useSyncExternalStore, selectors
order: 930
---
A tiny state library like Zustand: `createStore(initial)` and `useStore(store, selector)`.

- The store has `getState`, `setState` (a partial or an updater, merged into a new object) and `subscribe` (returns an unsubscribe).
- No listener runs if every key is unchanged (`Object.is`). Unsubscribing during a notification must not break the others.
- `useStore` uses `useSyncExternalStore` and re-renders only when the selected value changes.
