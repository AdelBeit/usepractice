---
name: Box
tier: advanced
topics: polymorphic components, generics, ComponentPropsWithRef
order: 1030
---
`Box` renders the element or component given by `as` (default `"div"`).

- Own prop `padding`: `"none"`, `"sm"`, `"md"` (default) or `"lg"`, which is `0`, `4px`, `8px` or `16px` as inline style, merged with a `style` prop. It is not passed on.
- Everything else, including `ref`, `className` and event handlers, passes through. A custom component works too: `as={Card}`.
- The types follow `as`: `<Box as="a" href>` is fine and `<Box href>` is an error. `onClick` sees the right element in `event.currentTarget`. `as={Card}` requires `Card`'s required props.
- At the bottom of the starter, every `@ts-expect-error` line must be an error, and nothing else may be.
