---
name: SubscribeForm
tier: intermediate
topics: useActionState, validation, async
order: 390
---
Use `useActionState` and `subscribe(email)` from `../_lib/mock-api`.

- A form with an email input (name `email`, label `Email`) and a `Subscribe` button.
- An invalid email shows `Enter a valid email` with no request. While waiting the button reads `Subscribing...` and is disabled.
- Success: `Thanks, you are subscribed.` Failure: the message in a `role="alert"`, and the typed email stays.
