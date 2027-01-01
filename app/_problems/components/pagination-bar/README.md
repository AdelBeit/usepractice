---
name: PaginationBar
tier: beginner
topics: pagination, state, derived state, accessibility
order: 320
---
Props `totalPages`, `initialPage` (1) and `onChange`.

- `<nav aria-label="Pagination">` with `Previous`, page buttons and `Next`. The ends are disabled. The current page has `aria-current="page"`.
- Show the first, last, current and neighbouring pages. A gap becomes `…`, unless it is a single page, which shows instead. Page 5 of 10: `1 … 4 5 6 … 10`.
