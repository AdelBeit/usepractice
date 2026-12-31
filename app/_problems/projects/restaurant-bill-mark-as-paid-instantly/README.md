---
name: Mark as paid instantly
tier: restaurant-bill
topics: optimistic updates
order: 11
entry: page.tsx
---
Make "Mark paid" show up instantly too. If the request fails (`PATCH /api/items/:id?d=fail`), put things back and tell the user.
