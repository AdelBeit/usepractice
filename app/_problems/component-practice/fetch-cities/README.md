---
name: FetchCities
tier: intermediate
topics: TanStack Query, debounce, dependent queries
order: 440
---
A search box with `useQuery` and `fetchCities(query)` from `../_lib/mock-api`.

- An input labeled `City`. Search only at 2 or more characters, after a 300 ms pause.
- `Searching...` while loading, `No cities found` when empty. Results are buttons. Clicking one shows `Selected: {city}` and fills the input.
- Keep the previous results on screen while new ones load.
