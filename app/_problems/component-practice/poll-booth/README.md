---
name: PollBooth
tier: intermediate
topics: Suspense, useSuspenseQuery, error boundaries, mutations
order: 500
---
Use `useSuspenseQuery` and `pollApi` (`get()`, `vote(optionId)`) from `../_lib/mock-api`.

- `Suspense` fallback `Loading poll...`. An `ErrorBoundary` from `../_lib/QueryDemo` shows `Could not load the poll` and a `Try again` button that resets the boundary and the query.
- Show the question and, per option, a button `{label}` with `{votes} votes ({percent}%)`.
- Voting updates from the response. Buttons are disabled while a vote runs.
