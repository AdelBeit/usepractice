---
name: Isolate and lazy load sections
tier: restaurant-bill
topics: error boundaries, Suspense, render props
order: 14
entry: page.tsx
---
One broken section shouldn't take down the page (`GET /api/guests/:id?d=fail`). A guest's receipt view is heavy, so only load it when someone opens it. Loading, error and empty handling is copy-pasted around the app, so centralize it.
