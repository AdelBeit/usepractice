---
name: useLongPress
tier: intermediate
topics: useState, custom hook
order: 590
---
Hook `useLongPress(callback, options?)`, with `options.delay` defaulting to 500 ms.

- Returns handlers to spread on an element: `onMouseDown`, `onMouseUp`, `onMouseLeave`, `onTouchStart`, `onTouchEnd`, `onTouchCancel`.
- Holding for `delay` calls `callback`. Releasing or leaving before that cancels it.
