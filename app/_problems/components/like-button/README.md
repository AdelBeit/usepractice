---
name: LikeButton
tier: intermediate
topics: TanStack Query, optimistic updates, rollback
order: 480
---
Prop `postId`. Use `likeApi.get(postId)` and `likeApi.toggle(postId)` (both return `{ liked, count }`).

- `Loading...` first. Then a `Like` / `Unlike` button and `{count} likes`.
- Update at once (optimistic) and roll back on failure, showing `Could not update your like` (`role="alert"`).
- Fast double clicks must end in the right state.
