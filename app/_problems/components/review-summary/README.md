---
name: ReviewSummary
tier: intermediate
topics: derived state, aggregation, union types
order: 1050
---
Prop `reviews` (types in the starter). Compute the numbers in a pure `summarize(reviews)` outside the component. It returns `{ average, counts }`, with `counts: Record<Rating, number>`.

**Summary and filters**
- Show `Average rating: 3.8` (one decimal, `Average rating: none` without reviews) and `10 reviews` (`1 review`).
- Show buttons `5 stars` down to `1 star`, each with its count and rounded share of all reviews: `5 stars: 4 (40%)`.
- Clicking a button shows only those reviews (`aria-pressed`). Clicking it again shows all. Only one band can be active. Show `Clear filter` only while a band is active.

**Reviews**
- Show reviews newest first, keeping the original order for ties. Show 4 at first.
- `Show 4 more reviews` loads the next 4 and counts what is left: `Show 2 more reviews`, `Show 1 more review`. Hide it when everything is shown. Changing the band goes back to 4.
- Show each review’s author, `★★★★☆` with `role="img"` and `aria-label="4 out of 5"`, date as `March 5, 2024`, and text. A band with no reviews shows `No reviews with this rating`.

`Rating` is the union `1 | 2 | 3 | 4 | 5`, and the chosen band is `Rating | null`.
