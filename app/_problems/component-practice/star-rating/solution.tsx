import { useState } from "react";

export type StarRatingProps = { max?: number; onChange?: (value: number) => void };

export function StarRating({ max = 5, onChange }: StarRatingProps) {
   const [rating, setRating] = useState(0);
   const [hovered, setHovered] = useState(0);

   const shown = hovered || rating;

   const rate = (value: number) => {
      const next = value === rating ? 0 : value;
      setRating(next);
      onChange?.(next);
   };

   return (
      <div>
         <div onMouseLeave={() => setHovered(0)}>
            {Array.from({ length: max }, (_, index) => {
               const value = index + 1;
               return (
                  <button
                     key={value}
                     type="button"
                     aria-label={`${value} ${value === 1 ? "star" : "stars"}`}
                     onClick={() => rate(value)}
                     onMouseEnter={() => setHovered(value)}
                  >
                     {value <= shown ? "★" : "☆"}
                  </button>
               );
            })}
         </div>
         <p>{rating > 0 ? `Rating: ${rating} of ${max}` : "No rating yet"}</p>
      </div>
   );
}
