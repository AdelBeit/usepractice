---
name: useInfiniteQuery
tier: advanced
topics: data fetching, pagination, reducers
order: 950
---
A hook that loads a list page by page: `useInfiniteQuery(fetchPage)`.

- `fetchPage(cursor)` returns `{ items, nextCursor }`. Load the first page on mount (cursor `null`).
- Returns `{ items, isInitialLoading, isLoadingMore, hasMore, error, loadMore, retry }`.
- `loadMore` does nothing while loading or when `hasMore` is false, and many calls load each page once. A failure keeps the loaded items, and `retry` repeats that page.
