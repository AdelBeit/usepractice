"use client";

import type { ComponentType } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

function Demo({ BetweenDates }: { BetweenDates: ComponentType }) {
   return (
      <div>
         <BetweenDates />
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo BetweenDates={exported<ComponentType>(userModule, "BetweenDates")} />;
}
