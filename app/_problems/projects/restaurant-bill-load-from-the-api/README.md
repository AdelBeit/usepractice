---
name: Load them from the API
tier: restaurant-bill
topics: useState, useEffect, data fetching, fetch cancelling
order: 2
entry: page.tsx
---
Same page, but the data now lives at `GET /api/items?limit=60`. Get it before you render. Show something while you wait. If the page goes away before the response arrives, the late response must not update it, and the request shouldn't be left running.

To catch a request while it is still running, add `&d=slow` to the URL. The response then takes about 1.5 seconds.
