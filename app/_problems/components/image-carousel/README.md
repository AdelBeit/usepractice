---
name: ImageCarousel
tier: beginner
topics: state, lists, accessibility
order: 310
---
Prop `slides`: `{ id, caption, color }[]`.

- Render only the current slide. `Previous` and `Next` wrap around.
- A paragraph `Slide 2 of 4`, and one dot button per slide: `aria-label="Go to slide 2"`, `aria-current="true"` on the current one.
