---
name: VirtualList
tier: intermediate
topics: performance, refs, derived state
order: 830
---
Props `items`, `itemHeight`, `height` and `overscan` (3).

- A scroll container of `height` with `role="list"`. Rows are `role="listitem"`, exactly `itemHeight` tall, placed by index.
- The scrollable area is `items.length * itemHeight` tall.
- Render only the visible rows plus `overscan`, driven by `scrollTop`.
