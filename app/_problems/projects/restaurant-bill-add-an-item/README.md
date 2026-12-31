---
name: Add an item
tier: restaurant-bill
topics: forms, labels, mutations, optimistic updates
order: 10
entry: page.tsx
---
Add a form that adds an item to the tab: `POST /api/items` with `{ guestId, name, priceCents }`. The new item should show up instantly. If the request fails (`POST /api/items?d=fail`), the user must be able to tell what happened and what state the list is in.

`GET /api/guests` returns every guest.
