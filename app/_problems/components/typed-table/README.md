---
name: Table
tier: advanced
topics: generics, mapped types, correlated types
order: 1020
---
Props `rows`, `columns`, `getRowKey(row)`, `onRowClick?(row)` and `emptyMessage` (`No rows`).

- A `<table>` with a `<th>` per column and a `<tr>` per row. A cell shows `column.render(value, row)`, or `String(value)` without `render`. A row click calls `onRowClick(row)`.
- No rows: one cell across every column with `emptyMessage`.
- `Column<Row>` is a union with one member per key: `key` is that key, and `render` receives that key's value type, not a union of every value. `Row` is inferred from `rows`.
- At the bottom of the starter, every `@ts-expect-error` line must be an error, and nothing else may be.
