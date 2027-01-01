---
name: GreetingForm
tier: intermediate
topics: useActionState, form elements
order: 610
---
Use `useActionState` with a form action: no `onSubmit`, no separate `useState`.

- A form with a text input named `name` and a `Greet` button.
- Nothing is shown before the first submit. After it, a `<p>` shows `Hello, <name>!`. Each submit replaces it.
- Clear the input after each submit.
