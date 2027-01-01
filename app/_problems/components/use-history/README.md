---
name: useHistory
tier: advanced
topics: hooks, reducers, state design
order: 980
---
`useHistory(initial, limit = 50)` returns `{ state, set, undo, redo, canUndo, canRedo, reset }`.

- `set(next)` (a value or an updater) pushes the old value to the undo steps and clears redo. An equal value (`Object.is`) does nothing.
- `undo` and `redo` step through. Keep at most `limit` undo steps. `reset` clears everything.
- The functions keep the same identity.
