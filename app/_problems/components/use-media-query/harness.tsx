"use client";

import { useState } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type UseMediaQuery = (query: string) => boolean;

function Demo({ useMediaQuery }: { useMediaQuery: UseMediaQuery }) {
   const [query, setQuery] = useState("(min-width: 768px)");
   const wide = useMediaQuery(query);
   const dark = useMediaQuery("(prefers-color-scheme: dark)");
   const reduced = useMediaQuery("(prefers-reduced-motion: reduce)");
   return (
      <div className="grid gap-2">
         <p>{query}: {String(wide)}</p>
         <p>dark mode: {String(dark)}</p>
         <p>reduced motion: {String(reduced)}</p>
         <button type="button" onClick={() => setQuery((q) => (q === "(min-width: 768px)" ? "(min-width: 1200px)" : "(min-width: 768px)"))}>
            Change query
         </button>
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return (
      <div>
         <Demo useMediaQuery={exported<UseMediaQuery>(userModule, "useMediaQuery")} />
      </div>
   );
}
