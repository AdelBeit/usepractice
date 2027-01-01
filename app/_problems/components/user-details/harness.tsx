"use client";

import type { ComponentType } from "react";
import { ApiControls } from "@/app/_lib/ApiControls";
import { QueryDemo } from "@/app/_lib/QueryDemo";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

function Demo({ UserDetails }: { UserDetails: ComponentType }) {
   return (
      <QueryDemo>
         <ApiControls />
         <UserDetails />
      </QueryDemo>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return (
      <div>
         <Demo UserDetails={exported<ComponentType>(userModule, "UserDetails")} />
      </div>
   );
}
