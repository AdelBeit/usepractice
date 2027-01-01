---
name: ShowMoreText
tier: beginner
topics: state, strings
order: 330
---
Props `text` and `limit` (100).

- Text within the limit: just the paragraph.
- Longer: the first `limit` characters (trimmed) plus `…` and a `Show more` button (`aria-expanded`). Expanded shows everything and `Show less`.
