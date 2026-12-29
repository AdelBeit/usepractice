---
name: EventRegistration
tier: intermediate
topics: forms, validation, TanStack Query, derived state
order: 530
---
Submit with `useMutation` and `submitForm("/register", values)` from `../_lib/mock-api`.

- **Fields** — `Full name`, `Email`, `Ticket` (Standard $20 or VIP $50), `Quantity` (1 to 5), a `Meals` fieldset (Vegetarian, Vegan, Gluten free), and a required `I agree to the code of conduct`.
- **Total** — Always show `Total: $...`. For more than 3 VIP tickets, apply 10% off and show `Total: $... (10% off)`.
- **Submitting** — Show errors after a submit attempt. While sending, disable the form and show `Registering...`.
- **Result** — On failure, show `Registration failed` and keep the input. On success, show a summary of all registration details.
