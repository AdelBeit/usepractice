import { useEffect, useState } from "react";

const DURATION = 5;

export function ClickFast() {
   const [started, setStarted] = useState(false);
   const [secondsLeft, setSecondsLeft] = useState(0);
   const [clicks, setClicks] = useState(0);
   const running = secondsLeft > 0;

   useEffect(() => {
      if (!running) return;
      const interval = setInterval(() => setSecondsLeft((prev) => prev - 1), 1000);
      return () => clearInterval(interval);
   }, [running]);

   function start() {
      setStarted(true);
      setClicks(0);
      setSecondsLeft(DURATION);
   }

   return (
      <div className="grid justify-start gap-2">
         <button type="button" onClick={start} disabled={running}>
            Start
         </button>
         <button type="button" onClick={() => setClicks((prev) => prev + 1)} disabled={!running}>
            Click me fast
         </button>
         {running && <p>{secondsLeft}s left</p>}
         {started && !running && <p>{clicks > 0 ? `You clicked ${clicks} times!` : "No clicks recorded."}</p>}
      </div>
   );
}
