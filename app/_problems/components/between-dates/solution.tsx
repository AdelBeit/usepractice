import { useState } from "react";

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function BetweenDates() {
   const [first, setFirst] = useState("");
   const [second, setSecond] = useState("");

   const days = first && second ? Math.round(Math.abs(new Date(second).getTime() - new Date(first).getTime()) / MS_PER_DAY) : null;

   return (
      <div className="grid gap-4">
         <label className="grid gap-1">
            Date #1
            <input type="date" value={first} onChange={(event) => setFirst(event.target.value)} />
         </label>
         <label className="grid gap-1">
            Date #2
            <input type="date" value={second} onChange={(event) => setSecond(event.target.value)} />
         </label>
         {days !== null && <p>Days between: {days}</p>}
      </div>
   );
}
