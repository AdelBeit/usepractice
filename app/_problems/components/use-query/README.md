---
name: useQuery
tier: advanced
topics: data fetching, cache, race conditions
order: 940
---
A small data hook without a library: `useQuery(key, fetcher, { enabled })`.

- Returns `{ data, error, status, isFetching, refetch }`. `status` is `"idle"` (when `enabled` is false), `"loading"`, `"success"` or `"error"`.
- A module-level cache by `key` shows cached `data` at once while it refetches quietly.
- Ignore stale responses after `key` changes, and anything after unmount.
