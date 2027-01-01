import { useState } from "react";

export type Bunny = { name: string; foodNeededPerDay: number };

const FOOD_PER_FEEDING = 5;

export function FeedTheBunny({ bunny }: { bunny: Bunny }) {
   const [eaten, setEaten] = useState(0);
   const fullyFed = eaten >= bunny.foodNeededPerDay;

   return (
      <div className="grid gap-2">
         <label className="grid gap-1">
            {bunny.name}
            <progress value={eaten} max={bunny.foodNeededPerDay} />
         </label>
         {fullyFed ? (
            <p>{bunny.name} is fully fed.</p>
         ) : (
            <button type="button" onClick={() => setEaten((prev) => Math.min(prev + FOOD_PER_FEEDING, bunny.foodNeededPerDay))}>
               Feed me
            </button>
         )}
      </div>
   );
}
