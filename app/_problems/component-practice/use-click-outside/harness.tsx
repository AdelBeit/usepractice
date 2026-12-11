"use client";

import { useState } from "react";
import type { RefObject } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type UseClickOutside = <T extends HTMLElement>(handler: () => void) => RefObject<T | null>;

function Demo({ useClickOutside }: { useClickOutside: UseClickOutside }) {
   const [outside, setOutside] = useState(0);
   const ref = useClickOutside<HTMLDivElement>(() => setOutside((n) => n + 1));
   return (
      <div className="grid gap-3">
         <div ref={ref} className="rounded border border-current/40 p-6">Click inside or outside this box</div>
         <p>Outside clicks: {outside}</p>
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return (
      <div>
         <Demo useClickOutside={exported<UseClickOutside>(userModule, "useClickOutside")} />
      </div>
   );
}
