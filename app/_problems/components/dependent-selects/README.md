---
name: LocationPicker
tier: intermediate
topics: forms, derived state
order: 850
---
Prop `data`: `Record<country, Record<state, string[]>>` (the arrays are cities).

- Three labeled selects, `Country`, `State` and `City`, each starting on a placeholder. State and City are disabled until the one above is chosen.
- Changing a select resets the ones below it.
- When all three are set: `You picked: Austin, Texas, United States`.
