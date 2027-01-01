"use client";

import { useState } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type UseInterval = (onTick: () => void, delayMs: number | null) => void;

function Demo({ useInterval }: { useInterval: UseInterval }) {
   const [seconds, setSeconds] = useState(0);
   const [running, setRunning] = useState(true);
   const [speed, setSpeed] = useState(1000);
   useInterval(() => setSeconds(seconds + 1), running ? speed : null);
   return (
      <div className="grid gap-3">
         <p>Ticks: {seconds}</p>
         <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => setRunning((r) => !r)}>{running ? "Pause" : "Resume"}</button>
            <button type="button" onClick={() => setSpeed(1000)}>1000 ms</button>
            <button type="button" onClick={() => setSpeed(100)}>100 ms</button>
         </div>
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return (
      <div>
         <Demo useInterval={exported<UseInterval>(userModule, "useInterval")} />
      </div>
   );
}
