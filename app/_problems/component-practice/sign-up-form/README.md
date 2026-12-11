---
name: SignUpForm
tier: intermediate
topics: forms, validation, accessibility
order: 520
---
Send with `submitForm("/signup", values)` from `../_lib/mock-api`.

- Fields: `Username` (3 to 16 of letters, digits, `_`), `Email`, `Password` (8 or more, a letter and a digit), `Confirm password`.
- Put the rules in one pure `validate(values)` outside the component. A field's error shows after blur or a submit attempt, then live.
- A `Show password` checkbox, and a checklist `8+ characters`, `A letter`, `A digit`.
- Invalid submit focuses the first bad field. Valid submit disables the form, then shows `Account created for {username}`.
