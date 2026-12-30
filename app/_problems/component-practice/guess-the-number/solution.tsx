import { useState } from "react";

function getStatus(difference: number) {
   if (difference === 0) return "SUCCESS";
   if (difference < 100) return "Hot";
   if (difference <= 1000) return "Warm";
   return "Cold";
}

export function GuessTheNumber({ targetNumber }: { targetNumber: number }) {
   const [guess, setGuess] = useState("");
   const isValid = guess.trim() !== "" && !Number.isNaN(Number(guess));

   return (
      <div className="grid gap-2">
         <label className="grid gap-1">
            Guess the number
            <input type="number" value={guess} onChange={(event) => setGuess(event.target.value)} />
         </label>
         {isValid && <p>{getStatus(Math.abs(Number(guess) - targetNumber))}</p>}
      </div>
   );
}
