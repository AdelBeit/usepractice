"use client";

import { useState } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type Debounced<A extends unknown[]> = { run: (...args: A) => void; cancel: () => void; flush: () => void };
type UseDebouncedCallback = <A extends unknown[]>(fn: (...args: A) => void, ms: number) => Debounced<A>;

function Demo({ useDebouncedCallback }: { useDebouncedCallback: UseDebouncedCallback }) {
   const [text, setText] = useState("");
   const [log, setLog] = useState<string[]>([]);
   const search = useDebouncedCallback((q: string) => setLog((l) => [...l, `search: ${q}`]), 500);
   return (
      <div className="grid gap-3">
         <input
            aria-label="Search"
            value={text}
            onChange={(e) => {
               setText(e.target.value);
               search.run(e.target.value);
            }}
         />
         <div className="flex gap-2">
            <button type="button" onClick={search.cancel}>Cancel</button>
            <button type="button" onClick={search.flush}>Flush</button>
         </div>
         <ul>{log.map((line, i) => <li key={i}>{line}</li>)}</ul>
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return (
      <div>
         <Demo useDebouncedCallback={exported<UseDebouncedCallback>(userModule, "useDebouncedCallback")} />
      </div>
   );
}
