---
name: SubscribeForm
tier: intermediate
topics: useActionState, validation, async
order: 390
---
Use `useActionState` and `subscribe(email)` from `../_lib/mock-api`.

- Show a form with an email input named `email` and labeled `Email`, and a `Subscribe` button.
- **Invalid email:** Show `Enter a valid email` without sending a request.
- **Waiting:** Disable the button and show `Subscribing...` on it.
- **Success:** Show `Thanks, you are subscribed.`
- **Failure:** Show the message in a `role="alert"` and keep the typed email.
