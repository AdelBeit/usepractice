import { useState } from "react";

export type Rating = 1 | 2 | 3 | 4 | 5;

export type Review = { id: string; author: string; rating: Rating; text: string; date: string };

export type Summary = { average: number | null; counts: Record<Rating, number> };

const BANDS: Rating[] = [5, 4, 3, 2, 1];
const PAGE_SIZE = 4;
const DATE = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" });

export function summarize(reviews: Review[]): Summary {
   const counts: Record<Rating, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
   let sum = 0;
   for (const review of reviews) {
      counts[review.rating] += 1;
      sum += review.rating;
   }
   return { average: reviews.length === 0 ? null : sum / reviews.length, counts };
}

function Stars({ rating }: { rating: Rating }) {
   return (
      <span role="img" aria-label={`${rating} out of 5`}>
         {"★".repeat(rating)}
         {"☆".repeat(5 - rating)}
      </span>
   );
}

export function ReviewSummary({ reviews }: { reviews: Review[] }) {
   const [band, setBand] = useState<Rating | null>(null);
   const [shown, setShown] = useState(PAGE_SIZE);
   const { average, counts } = summarize(reviews);
   const matching = band === null ? reviews : reviews.filter((review) => review.rating === band);
   const sorted = [...matching].sort((a, b) => b.date.localeCompare(a.date));
   const left = sorted.length - shown;

   function choose(next: Rating | null) {
      setBand(next);
      setShown(PAGE_SIZE);
   }

   return (
      <section className="grid gap-3">
         <p>Average rating: {average === null ? "none" : average.toFixed(1)}</p>
         <p>{reviews.length === 1 ? "1 review" : `${reviews.length} reviews`}</p>
         <div className="flex flex-wrap gap-2">
            {BANDS.map((rating) => (
               <button key={rating} type="button" aria-pressed={band === rating} onClick={() => choose(band === rating ? null : rating)}>
                  {rating} {rating === 1 ? "star" : "stars"}: {counts[rating]} ({reviews.length === 0 ? 0 : Math.round((counts[rating] / reviews.length) * 100)}%)
               </button>
            ))}
            {band !== null ? (
               <button type="button" onClick={() => choose(null)}>
                  Clear filter
               </button>
            ) : null}
         </div>
         {sorted.length === 0 ? (
            <p>No reviews with this rating</p>
         ) : (
            <ul className="grid gap-3">
               {sorted.slice(0, shown).map((review) => (
                  <li key={review.id}>
                     <strong>{review.author}</strong> <Stars rating={review.rating} />
                     <p>{DATE.format(new Date(review.date))}</p>
                     <p>{review.text}</p>
                  </li>
               ))}
            </ul>
         )}
         {left > 0 ? (
            <button type="button" onClick={() => setShown(shown + PAGE_SIZE)}>
               Show {Math.min(PAGE_SIZE, left)} more {Math.min(PAGE_SIZE, left) === 1 ? "review" : "reviews"}
            </button>
         ) : null}
      </section>
   );
}
