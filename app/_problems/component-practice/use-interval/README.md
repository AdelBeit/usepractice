---
name: useInterval
tier: intermediate
topics: custom hook, effects, timers
order: 350
---
`useInterval(onTick, delayMs)`, where `delayMs` is a number or `null`.

- Calls `onTick` every `delayMs`. `null` pauses.
- Changing the delay restarts the timer. Changing `onTick` does not (the newest one runs).
- Unmount clears the timer.
