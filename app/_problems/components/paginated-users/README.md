---
name: PaginatedUsers
tier: intermediate
topics: pagination, useState, TanStack Query
order: 710
---
Component `PaginatedUsers`, using a paginated query with `fetchUsersPage(page)` from `../_lib/mock-api`.

- While the first page loads, show `<p>Loading...</p>`.
- Show each user's name and email, each in its own `<p>`. Keep the previous page visible while the next one loads.
- `Previous` and `Next` buttons and an `X of Y` page indicator.
- Disable `Previous` on the first page. Disable `Next` on the last page and while a page is loading.
