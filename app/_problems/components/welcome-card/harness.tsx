"use client";

import type { ComponentType } from "react";
import { ApiControls } from "@/app/_lib/ApiControls";
import { QueryDemo } from "@/app/_lib/QueryDemo";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

function Demo({ WelcomeCard }: { WelcomeCard: ComponentType }) {
   return (
      <QueryDemo>
         <ApiControls />
         <WelcomeCard />
      </QueryDemo>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return (
      <div>
         <Demo WelcomeCard={exported<ComponentType>(userModule, "WelcomeCard")} />
      </div>
   );
}
