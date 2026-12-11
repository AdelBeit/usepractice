---
name: UserDetails
tier: intermediate
topics: useEffect, form elements, TanStack Query
order: 700
---
Component `UserDetails`.

- Load the user with `useQuery` and `profileApi.get()` from `../_lib/mock-api`. While loading, show `<p>Loading...</p>`.
- Then show a form with inputs labeled `First Name`, `Last Name` and `Email`, and a `Save` button.
- `Save` calls `profileApi.save(values)` with `useMutation`.
