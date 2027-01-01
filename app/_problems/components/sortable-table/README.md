---
name: SortableTable
tier: intermediate
topics: state, derived state, accessibility
order: 880
---
Prop `rows`: `{ name, role, age }[]`.

- A table with `Name`, `Role` and `Age`. Each header is a button, and its `<th>` has `aria-sort`.
- Click: ascending, then descending, then the original order. One column at a time.
- Compare text with `localeCompare` and age as a number. Keep ties in order. Don't mutate `rows`.
