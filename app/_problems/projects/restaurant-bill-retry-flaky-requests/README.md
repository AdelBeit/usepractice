---
name: Retry flaky requests
tier: restaurant-bill
topics: retries
order: 5
entry: page.tsx
---
Same page, but the guest URL is now flaky (`GET /api/guests/:id?d=flaky`): about half of the requests fail. The names should still show up.
