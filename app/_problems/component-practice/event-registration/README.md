---
name: EventRegistration
tier: intermediate
topics: forms, validation, TanStack Query, derived state
order: 530
---
Submit with `useMutation` and `submitForm("/register", values)` from `../_lib/mock-api`.

- Fields: `Full name`, `Email`, `Ticket` (Standard $20 or VIP $50), `Quantity` (1 to 5), a `Meals` fieldset (Vegetarian, Vegan, Gluten free), and a required `I agree to the code of conduct`.
- `Total: $...` always shows. VIP over 3 tickets gets 10% off: `Total: $... (10% off)`.
- Errors after a submit attempt. Sending: `Registering...`, form disabled. Failure: `Registration failed`, input kept. Success: a summary of everything.
