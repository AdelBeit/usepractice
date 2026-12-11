"use client";

import type { ComponentType } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

function Demo({ Countdown }: { Countdown: ComponentType }) {
   return (
      <div>
         <Countdown />
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo Countdown={exported<ComponentType>(userModule, "Countdown")} />;
}
