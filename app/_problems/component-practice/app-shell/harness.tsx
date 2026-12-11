"use client";

import type { ComponentType } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

function Demo({ AppShell }: { AppShell: ComponentType }) {
   return (
      <div>
         <AppShell />
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo AppShell={exported<ComponentType>(userModule, "AppShell")} />;
}
