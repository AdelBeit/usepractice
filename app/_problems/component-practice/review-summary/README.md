---
name: ReviewSummary
tier: intermediate
topics: derived state, aggregation, union types
order: 1050
---
Prop `reviews` (types in the starter). Compute the numbers in a pure `summarize(reviews)` outside the component. It returns `{ average, counts }`, with `counts: Record<Rating, number>`.

- `Average rating: 3.8` (one decimal, `Average rating: none` without reviews) and `10 reviews` (`1 review`).
- Buttons `5 stars` down to `1 star`, each with its count and share of all reviews: `5 stars: 4 (40%)`, rounded. Clicking one shows only those reviews (`aria-pressed`), and clicking it again shows all. `Clear filter` appears only while one is active. One band at a time.
- Reviews are newest first (ties keep the original order). Show 4 at first. `Show 4 more reviews` loads the next 4 and counts what is left: `Show 2 more reviews`, `Show 1 more review`. It is hidden when everything is shown. Changing the band goes back to 4.
- Each review: the author, `★★★★☆` with `role="img"` and `aria-label="4 out of 5"`, the date as `March 5, 2024`, and the text. A band with no reviews shows `No reviews with this rating`.
- `Rating` is the union `1 | 2 | 3 | 4 | 5`, and the chosen band is `Rating | null`.
