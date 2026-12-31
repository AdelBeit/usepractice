---
name: Search, filter and sort
tier: restaurant-bill
topics: rendering lists, memoization, useRef, custom hooks
order: 9
entry: page.tsx
---
The tab now has hundreds of items: `GET /api/items?d=slow` with no limit. Make the input box search them by name, add a paid/unpaid filter, and let the user sort by price or name. Typing must still feel instant.
