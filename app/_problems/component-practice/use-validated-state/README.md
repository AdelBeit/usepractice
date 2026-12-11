---
name: useValidatedState
tier: intermediate
topics: custom hook, validation
order: 370
---
`useValidatedState(initial, validate)` returns `{ value, setValue, error, isValid }`.

- `validate(value)` returns an error message or `null`.
- `isValid` is always accurate. `error` stays `null` until `setValue` has been called once.
