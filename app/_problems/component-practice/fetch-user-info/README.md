---
name: FetchUserInfo
tier: intermediate
topics: useState, TanStack Query
order: 690
---
Component `Users`, prop `ids: string[]`. Fetch every user in parallel with a single `useQueries` call and `fetchUser(id)` from `../_lib/mock-api`.

- While loading, show a loading state.
- If any fetch fails, show an error message.
- Otherwise list each user's name and email.
