"use client";

import type { ComponentType } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

function Demo({ PasswordField }: { PasswordField: ComponentType }) {
   return (
      <div>
         <PasswordField />
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo PasswordField={exported<ComponentType>(userModule, "PasswordField")} />;
}
