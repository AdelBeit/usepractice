"use client";

import type { ComponentType } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

function Demo({ DynamicTable }: { DynamicTable: ComponentType }) {
   return (
      <div>
         <DynamicTable />
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo DynamicTable={exported<ComponentType>(userModule, "DynamicTable")} />;
}
