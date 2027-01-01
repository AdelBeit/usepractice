---
name: ActivityFeed
tier: beginner
topics: discriminated unions, narrowing, exhaustive checks
order: 1010
---
Props `activities` (`Activity[]`). The `Activity` union is in the starter.

- One `<li>` per activity: `Ada commented: nice work`, `Ada liked "Hooks"`, `Ada followed you`, `Ada uploaded 1 file` (`3 files`). Write that text in a pure `describe(activity)`: a `switch` on `kind` with an `assertNever` default, so a new kind fails to compile.
- Buttons `All (4)`, `Comments (2)`, `Likes (1)`, `Follows (0)`, `Uploads (1)` (`aria-pressed`). A kind shows only its activities. No matches shows `No activity`.
- `selectKind(activities, kind)` returns `Extract<Activity, { kind: K }>[]`, with no `as`. The labels live in a `Record<ActivityKind, string>`.
- At the bottom of the starter, every `@ts-expect-error` line must be an error, and nothing else may be.
