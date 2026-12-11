---
name: usePrevious
tier: intermediate
topics: useState, useEffect, custom hook
order: 560
---
Hook `usePrevious(value)` returns the value from the previous render.

- On the first render it returns `undefined`.
- After a re-render it returns the value the hook received on the render before.
