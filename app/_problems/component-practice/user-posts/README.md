---
name: UserPosts
tier: intermediate
topics: TanStack Query, dependent queries, caching
order: 450
---
- A select labeled `User` (placeholder `Choose a user`, then Ada `u1`, Alan `u2`, Grace `u3`, Linus `u4`). Until chosen: `Pick a user to see their posts`, and no request.
- Then load posts with `useQuery` and `fetchPostsByUser(userId)` from `../_lib/mock-api`: title and body of each.
- First load: `Loading posts...`. A user already loaded shows at once, with `Refreshing...` while it refetches.
- Failure: `Could not load posts` and a `Retry` button.
