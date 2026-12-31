---
name: Show the items
tier: restaurant-bill
topics: rendering lists
order: 1
entry: page.tsx
---
A restaurant tab. Every item on the tab was ordered by a guest, and many items belong to the same guest. An item is `{ id, guestId, name, priceCents, paid }`.

`data.ts` exports a hard-coded `items` array. Use it to render a list: the name on top, the price and paid status under it. The paid status should display as paid or unpaid. Show the price as real currency, like `$12.32`.
