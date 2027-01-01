---
name: useForm
tier: advanced
topics: forms, custom hook, validation
order: 970
---
A small form hook with plain React: `useForm({ initialValues, validate, onSubmit })`.

- Returns `values`, `errors`, `isSubmitting`, `isValid`, `register(name)`, `handleSubmit` and `reset`.
- `register` spreads `name`, `value`, `onChange` and `onBlur` onto an input. A field is touched on blur.
- `errors` show for touched fields, or every field after a submit attempt. They are derived, never stored.
- `handleSubmit` calls `onSubmit` only when valid. `isSubmitting` is true while it runs, even if it rejects.
