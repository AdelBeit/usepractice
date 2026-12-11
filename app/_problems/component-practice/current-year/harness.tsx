"use client";

import type { ComponentType } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

function Demo({ CurrentYear }: { CurrentYear: ComponentType }) {
   return (
      <div>
         <CurrentYear />
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo CurrentYear={exported<ComponentType>(userModule, "CurrentYear")} />;
}
