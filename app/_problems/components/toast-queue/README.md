---
name: ToastProvider
tier: intermediate
topics: context, timers, accessibility
order: 750
---
`ToastProvider` and `useToast()`, which returns `{ toast(message, { durationMs }) }` (3000 by default).

- A `role="region"` `aria-label="Notifications"` `aria-live="polite"` area. Each toast shows its message and a `Dismiss` button, and goes away after its duration.
- At most 3 are visible. The rest queue, and a timer starts when a toast becomes visible.
- `useToast` outside the provider throws `useToast must be used inside ToastProvider`.
