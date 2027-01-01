"use client";

import type { ComponentType } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

function Demo({ HistoryStack }: { HistoryStack: ComponentType }) {
   return (
      <div>
         <HistoryStack />
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo HistoryStack={exported<ComponentType>(userModule, "HistoryStack")} />;
}
