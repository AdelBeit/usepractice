"use client";

import type { ComponentType } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

function Demo({ SimpleCounter }: { SimpleCounter: ComponentType }) {
   return (
      <div>
         <SimpleCounter />
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo SimpleCounter={exported<ComponentType>(userModule, "SimpleCounter")} />;
}
