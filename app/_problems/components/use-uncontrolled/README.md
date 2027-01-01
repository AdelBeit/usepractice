---
name: useUncontrolled
tier: intermediate
topics: custom hook, controlled vs uncontrolled
order: 380
---
`useUncontrolled({ value, defaultValue, onChange })` returns `[value, setValue]`.

- **Controlled:** When `value` is given, setting the value only calls `onChange`.
- **Uncontrolled:** Otherwise, keep state starting from `defaultValue`. Setting the value updates that state and calls `onChange`.
