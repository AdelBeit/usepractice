---
name: useMutation
tier: advanced
topics: async state, mutations, race conditions
order: 960
---
A hook for an action on demand: `useMutation(action, { onSuccess, onError })`.

- Returns `{ submit, status, data, error, reset }`. `status`: `"idle"`, `"pending"`, `"success"`, `"error"`.
- `submit` never throws: it resolves the data, or `undefined` on failure. Callbacks run after the state update and use the newest functions.
- Only the latest call updates the state. `reset` goes back to idle and ignores a pending result. Nothing updates after unmount.
