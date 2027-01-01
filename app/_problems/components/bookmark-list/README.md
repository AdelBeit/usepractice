---
name: BookmarkList
tier: intermediate
topics: TanStack Query, mutations, invalidation
order: 470
---
Use `bookmarkApi` (`list`, `add({ title, url })`, `remove(id)`) from `../_lib/mock-api` with `useQuery` and `useMutation`.

- `Loading bookmarks...`, and on error `Could not load bookmarks` (`role="alert"`).
- Each bookmark is a link plus a `Remove {title}` button.
- A form with `Title` and `URL` inputs and an `Add bookmark` button (`Adding...` while pending). Blank fields are not sent. Refetch after each change.
- A failed add shows `Could not add bookmark` and keeps the fields. Success clears them.
