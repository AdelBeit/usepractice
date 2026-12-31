---
name: Show guest names
tier: restaurant-bill
topics: caching, custom hooks
order: 4
entry: page.tsx
---
Each item has a `guestId`. Show the guest's name on every row, from `GET /api/guests/:id?d=slow` (about 1.5s per request). There are 60 items but only 12 guests. The page shouldn't send 60 requests or take 60 waits.

A guest is `{ id, name, owesCents, itemCount }`.
