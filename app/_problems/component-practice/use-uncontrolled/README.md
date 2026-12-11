---
name: useUncontrolled
tier: intermediate
topics: custom hook, controlled vs uncontrolled
order: 380
---
`useUncontrolled({ value, defaultValue, onChange })` returns `[value, setValue]`.

- `value` given: controlled. Setting only calls `onChange`.
- Otherwise it keeps its own state from `defaultValue` and also calls `onChange`.
