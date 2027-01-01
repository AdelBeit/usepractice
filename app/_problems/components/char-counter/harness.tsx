"use client";

import { useState } from "react";
import type { ComponentType } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type CharCounterProps = { limit?: number; onSend: (text: string) => void };

function Demo({ CharCounter }: { CharCounter: ComponentType<CharCounterProps> }) {
   const [sent, setSent] = useState<string[]>([]);
   return (
      <div className="grid gap-4">
         <CharCounter onSend={(text) => setSent((prev) => [...prev, text])} />
         <ul className="list-disc pl-5">
            {sent.map((text, i) => (
               <li key={i}>{text}</li>
            ))}
         </ul>
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return (
      <div>
         <Demo CharCounter={exported<ComponentType<CharCounterProps>>(userModule, "CharCounter")} />
      </div>
   );
}
