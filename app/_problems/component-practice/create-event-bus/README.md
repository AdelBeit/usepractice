---
name: createEventBus
tier: advanced
topics: typescript generics, subscriptions, hooks
order: 990
---
`createEventBus<Events>()` returns `{ on, emit }`, plus a hook `useEvent(bus, event, handler)`.

- `on(event, handler)` subscribes and returns an unsubscribe. `emit(event, payload)` calls that event's handlers in order. Types check the payloads.
- Unsubscribing during an emit must not skip any handler. Handlers added during an emit wait for the next one.
- `useEvent` subscribes in an effect and always calls the latest `handler` without resubscribing.
