---
name: FeedbackForm
tier: intermediate
topics: forms, validation, async submit
order: 510
---
Send with `submitForm("/feedback", values)` from `../_lib/mock-api`.

**Fields:** `Name` (optional), `Email` (required, valid), `Rating` (select 1 to 5, required, placeholder `Choose`), `Message` (at least 10 characters), and `Contact me back` (checkbox).

- **Validation:** Show errors under each field with `role="alert"` and `aria-invalid`. Validate on submit, then live. Focus the first invalid field.
- **Sending:** Disable the fields and show `Sending...` on the button.
- **Failure:** Show `Could not send your feedback` and keep the values.
- **Success:** Show `Thanks for the feedback!` and a `Send another` button.
