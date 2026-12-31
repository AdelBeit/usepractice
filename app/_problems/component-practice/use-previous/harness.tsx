"use client";

import { useState } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type UsePrevious = <T>(value: T) => T | undefined;

function Demo({ usePrevious }: { usePrevious: UsePrevious }) {
   const [name, setName] = useState("Alice");
   const [renders, setRenders] = useState(1);
   const previousName = usePrevious(name);
   return (
      <div className="grid gap-3">
         <label className="grid gap-1">
            Name
            <input value={name} onChange={(event) => setName(event.target.value)} />
         </label>
         <p>Now: {name}</p>
         <p>Before: {String(previousName)}</p>
         <button type="button" onClick={() => setRenders(renders + 1)}>
            Re-render with the same name
         </button>
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return (
      <div>
         <Demo usePrevious={exported<UsePrevious>(userModule, "usePrevious")} />
      </div>
   );
}
