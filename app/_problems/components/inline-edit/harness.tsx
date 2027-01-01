"use client";

import { useState } from "react";
import type { ComponentType } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type InlineEditProps = { value: string; onSave: (next: string) => void };

function Demo({ InlineEdit }: { InlineEdit: ComponentType<InlineEditProps> }) {
   const [title, setTitle] = useState("Quarterly planning notes");
   const [saves, setSaves] = useState(0);
   return (
      <div className="grid gap-4">
         <InlineEdit
            value={title}
            onSave={(next) => {
               setTitle(next);
               setSaves((n) => n + 1);
            }}
         />
         <p className="text-sm opacity-60">onSave called {saves} times. Parent state: {title}</p>
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return (
      <div>
         <Demo InlineEdit={exported<ComponentType<InlineEditProps>>(userModule, "InlineEdit")} />
      </div>
   );
}
