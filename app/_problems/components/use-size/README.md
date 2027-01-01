---
name: useSize
tier: intermediate
topics: useState, custom hook
order: 600
---
Hook `useSize()` returns `{ ref, width, height }`.

- Attach `ref` to an element. Width and height follow its size, using `ResizeObserver`.
- Both are 0 on the first render or when nothing is observed.
- Disconnect the observer on unmount.
