"use client";

import type { ComponentType } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

function Demo({ PhoneApp }: { PhoneApp: ComponentType }) {
   return (
      <div>
         <PhoneApp />
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo PhoneApp={exported<ComponentType>(userModule, "PhoneApp")} />;
}
