import { useEffect, useState } from "react";

const DURATION = 30;

export function Countdown() {
   const [seconds, setSeconds] = useState(DURATION);
   const [status, setStatus] = useState<"idle" | "running" | "paused">("idle");

   useEffect(() => {
      if (status !== "running") return;
      const timeout = setTimeout(() => {
         if (seconds === 1) {
            setSeconds(DURATION);
            setStatus("idle");
         } else {
            setSeconds(seconds - 1);
         }
      }, 1000);
      return () => clearTimeout(timeout);
   }, [status, seconds]);

   function stop() {
      setSeconds(DURATION);
      setStatus("idle");
   }

   return (
      <div className="grid justify-start gap-2">
         <p>{seconds}s</p>
         <div className="flex gap-2">
            {status === "idle" && (
               <button type="button" onClick={() => setStatus("running")}>
                  Start
               </button>
            )}
            {status === "running" && (
               <button type="button" onClick={() => setStatus("paused")}>
                  Pause
               </button>
            )}
            {status === "paused" && (
               <button type="button" onClick={() => setStatus("running")}>
                  Resume
               </button>
            )}
            {status !== "idle" && (
               <button type="button" onClick={stop}>
                  Stop
               </button>
            )}
         </div>
      </div>
   );
}
