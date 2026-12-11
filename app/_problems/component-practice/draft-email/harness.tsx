"use client";

import type { ComponentType } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

function Demo({ DraftEmail }: { DraftEmail: ComponentType }) {
   return (
      <div>
         <DraftEmail />
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo DraftEmail={exported<ComponentType>(userModule, "DraftEmail")} />;
}
