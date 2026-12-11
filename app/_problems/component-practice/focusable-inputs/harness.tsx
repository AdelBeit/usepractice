"use client";

import type { ComponentType } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

function Demo({ FocusableInputs }: { FocusableInputs: ComponentType }) {
   return (
      <div>
         <FocusableInputs />
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo FocusableInputs={exported<ComponentType>(userModule, "FocusableInputs")} />;
}
