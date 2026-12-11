"use client";

import { useState } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type Queue<T> = {
   items: T[];
   size: number;
   first: T | undefined;
   add: (...items: T[]) => void;
   take: () => T | undefined;
   clear: () => void;
};
type UseQueue = <T>(initial?: T[]) => Queue<T>;

function Demo({ useQueue }: { useQueue: UseQueue }) {
   const queue = useQueue<string>();
   const [counter, setCounter] = useState(1);
   const [log, setLog] = useState("");
   return (
      <div className="grid gap-3">
         <p>Queue ({queue.size}): {queue.items.join(", ") || "empty"}</p>
         <p>First: {queue.first ?? "none"}</p>
         <p>{log}</p>
         <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => { queue.add(`item ${counter}`); setCounter((c) => c + 1); }}>Add</button>
            <button type="button" onClick={() => setLog(`Took ${queue.take() ?? "nothing"}`)}>Take</button>
            <button type="button" onClick={() => setLog(`Took ${queue.take() ?? "nothing"} then ${queue.take() ?? "nothing"}`)}>Take twice</button>
            <button type="button" onClick={queue.clear}>Clear</button>
         </div>
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return (
      <div>
         <Demo useQueue={exported<UseQueue>(userModule, "useQueue")} />
      </div>
   );
}
