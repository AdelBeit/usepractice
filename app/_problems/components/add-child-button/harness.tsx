"use client";

import type { ComponentType } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

function Demo({ Parent }: { Parent: ComponentType }) {
   return (
      <div>
         <Parent />
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo Parent={exported<ComponentType>(userModule, "Parent")} />;
}
