---
name: UserHoverList
tier: intermediate
topics: tanstack query, prefetching, cache
order: 900
---
Make user details feel instant with TanStack Query and `fetchUser(id)` from `../_lib/mock-api`.

- Buttons `User 1` to `User 5` (ids `u1` to `u5`). Clicking one shows that user's name and email via `useQuery` (key `["user", id]`, `staleTime: 30_000`).
- `Pick a user` at first, `Loading…` while loading, errors in a `role="alert"`.
- Hovering or focusing a button prefetches it (same key and `staleTime`) unless it is already fresh.
