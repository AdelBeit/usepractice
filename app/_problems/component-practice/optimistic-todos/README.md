---
name: OptimisticTodos
tier: intermediate
topics: TanStack Query, optimistic updates
order: 490
---
Use `todoApi` (`list`, `add(text)`, `toggle(id)`) with `useQuery` and `useMutation`.

- `Loading todos...`. An input labeled `New todo`, an `Add todo` button, and a checkbox per todo named by its text.
- Add shows the todo at once (muted). If it fails it disappears and `Could not add todo` shows.
- Toggle flips at once. If it fails it flips back and `Could not update todo` shows.
- Refetch after each mutation.
