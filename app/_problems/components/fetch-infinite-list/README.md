---
name: FetchInfiniteList
tier: intermediate
topics: pagination, useState, TanStack Query
order: 720
---
Component `ItemList`, using `useInfiniteQuery` with `fetchItemsPage` from `../_lib/mock-api`.

- While the first page loads, show `Loading items...`
- Show each item's title and description.
- A `Load more` button fetches the next page. While it loads, disable it and show `Loading more...`
- When there are no more pages, show `No more items to load`.
- On error, show an error message.
