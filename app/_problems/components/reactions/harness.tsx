"use client";

import type { ComponentType } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

function Demo({ Reactions }: { Reactions: ComponentType }) {
   return (
      <div>
         <Reactions />
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo Reactions={exported<ComponentType>(userModule, "Reactions")} />;
}
