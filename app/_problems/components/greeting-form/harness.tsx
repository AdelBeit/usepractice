"use client";

import type { ComponentType } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

function Demo({ GreetingForm }: { GreetingForm: ComponentType }) {
   return (
      <div>
         <GreetingForm />
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo GreetingForm={exported<ComponentType>(userModule, "GreetingForm")} />;
}
