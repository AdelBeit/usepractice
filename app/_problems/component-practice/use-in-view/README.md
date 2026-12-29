---
name: useInView
tier: intermediate
topics: hooks, refs, browser APIs
order: 820
---
`useInView(options?)` returns `{ ref, inView }`. `ref` is a callback ref.

- `inView` is true while any part of the element is in the viewport (`IntersectionObserver`).
- `options.rootMargin` defaults to `"0px"`. With `options.once`, stay true after the element first enters view and disconnect.
- Observe when the element attaches, disconnect when it detaches or unmounts.
