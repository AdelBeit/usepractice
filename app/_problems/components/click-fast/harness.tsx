"use client";

import type { ComponentType } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

function Demo({ ClickFast }: { ClickFast: ComponentType }) {
   return (
      <div>
         <ClickFast />
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo ClickFast={exported<ComponentType>(userModule, "ClickFast")} />;
}
