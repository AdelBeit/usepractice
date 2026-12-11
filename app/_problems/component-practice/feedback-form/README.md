---
name: FeedbackForm
tier: intermediate
topics: forms, validation, async submit
order: 510
---
Send with `submitForm("/feedback", values)` from `../_lib/mock-api`.

- Fields: `Name` (optional), `Email` (required, valid), `Rating` (select 1 to 5, required, placeholder `Choose`), `Message` (at least 10 characters), `Contact me back` (checkbox).
- Errors under each field (`role="alert"`, `aria-invalid`). Validate on submit, then live. Focus the first invalid field.
- Sending: button `Sending...`, fields disabled. Failure: `Could not send your feedback`, values kept. Success: `Thanks for the feedback!` and a `Send another` button.
