---
name: StaleTimeLab
tier: intermediate
topics: tanstack query, cache, staleTime
order: 910
---
Explore the TanStack Query cache.

- Selects labeled `staleTime` (`0`, `5 seconds`, `Infinity`) and `gcTime` (`0`, `10 seconds`, `5 minutes`), and a `Show panel` / `Hide panel` button.
- The panel uses `useQuery` (key `["visitors"]`, `fetchVisitors`) and shows `Visitors: 42`, `Last updated: 12:03:41`, `Loading…` or `Updating…`, and a `Refetch` button.
- Try each setting with hide and show and explain what you see, in a comment.
