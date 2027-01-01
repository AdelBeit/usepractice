---
name: LiveVisitors
tier: intermediate
topics: TanStack Query, polling
order: 460
---
Poll with `useQuery` and `fetchVisitors()` from `../_lib/mock-api`.

- Show `{n} visitors online` (`Loading...` before the first answer). Refresh every 2 seconds.
- A `Live updates` checkbox (on). Turning it off stops polling and keeps the number.
- Show `Updating...` during a refresh without hiding the number. If it fails, keep the number and add `Connection lost, retrying...`.
