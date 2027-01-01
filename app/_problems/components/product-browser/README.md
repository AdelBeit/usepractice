---
name: ProductBrowser
tier: intermediate
topics: derived state, Set state, sorting, pagination
order: 1040
---
Prop `products` (types in the starter). Keep the rules in one pure `selectProducts(products, { filters, sort, page })` outside the component. It returns `{ items, total, pageCount }`.

**Filters**
- Checkbox groups `Category`, `Brand` and `Color` list every value found in `products`, sorted. Keep each group as a `Set<string>` in state and never mutate it.
- A `Min rating` select has `Any`, `3+` and `4+`.
- Within a group any checked value matches. Across groups every group must match. A product matches `Color` when any of its variants has that color.
- `Clear all (3)` appears only while a filter is on. It counts checked boxes plus a `Min rating` other than `Any`, and leaves the sort alone.

**Sort**
- A `Sort` select has `Newest` (default), `Top rated`, `Price: low to high` (by the cheapest variant), and `Price: high to low` (by the priciest).
- Ties keep the original order. Use a `Record<SortKey, ...>` of comparators.

**Results**
- Show 4 per page, with `Previous`, `Next` and `Page 1 of 3`, hidden when nothing matches. Any filter or sort change goes back to page 1.
- A paragraph reads `9 products` (`1 product`). Nothing matching shows `No products match`.
- Each card shows the name, `Rating 4.5`, the price of its selected variant (`$25`) and a button per variant color (`aria-pressed`). The cheapest variant starts selected.
