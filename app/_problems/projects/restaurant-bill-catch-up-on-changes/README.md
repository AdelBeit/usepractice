---
name: Catch up on payments made elsewhere
tier: restaurant-bill
topics: polling
order: 7
entry: page.tsx
---
Someone can also pay from another phone: `POST /api/dev/pay-random` simulates that. The page should catch up on its own, without a reload.
