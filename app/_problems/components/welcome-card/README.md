---
name: WelcomeCard
tier: intermediate
topics: Suspense, TanStack Query
order: 730
---
Component `WelcomeCard`: load a message with `useSuspenseQuery` and `fetchWelcomeMessage()` from `../_lib/mock-api`.

- Suspense fallback: `<p>Loading...</p>`.
- Catch fetch errors with an error boundary and show the error. This project has no `react-error-boundary`, so use `ErrorBoundary` from `../_lib/QueryDemo`.
- Wrap it in `QueryErrorResetBoundary` so a retry button really refetches.
