"use client";

import type { ComponentType } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

function Demo({ CreateColor }: { CreateColor: ComponentType }) {
   return (
      <div>
         <CreateColor />
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo CreateColor={exported<ComponentType>(userModule, "CreateColor")} />;
}
