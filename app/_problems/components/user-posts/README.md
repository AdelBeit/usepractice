---
name: UserPosts
tier: intermediate
topics: TanStack Query, dependent queries, caching
order: 450
---
Show a select labeled `User` with the placeholder `Choose a user` and the options Ada (`u1`), Alan (`u2`), Grace (`u3`), and Linus (`u4`).

- **No selection** — Show `Pick a user to see their posts` without making a request.
- **User selected** — Load posts with `useQuery` and `fetchPostsByUser(userId)` from `../_lib/mock-api`. Show each post’s title and body.
- **Loading** — Show `Loading posts...` on first load. Show cached posts immediately and add `Refreshing...` while refetching.
- **Failure** — Show `Could not load posts` and a `Retry` button.
