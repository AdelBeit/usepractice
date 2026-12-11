---
name: ReorderList
tier: intermediate
topics: state, lists, focus, accessibility
order: 780
---
Prop `initialItems` (unique strings).

- An ordered list. Each item has `Move {item} up` and `Move {item} down` buttons (`aria-label`, ▲ and ▼). The first can't go up, the last can't go down.
- After a move, focus stays on the pressed button, or on the item's other button if that one became disabled.
- A visually hidden `aria-live="polite"` line: `Moved Banana to position 2 of 4`.
