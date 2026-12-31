---
name: Mark an item as paid
tier: restaurant-bill
topics: mutations
order: 6
entry: page.tsx
---
Add a "Mark paid" button on each unpaid item (`PATCH /api/items/:id` with `{ "paid": true }`). Each row also shows how much its guest still owes (`owesCents` from the guest), and that number has to stay right after a payment, on every row of that guest.
