"use client";

import type { ComponentType } from "react";
import { ApiControls } from "@/app/_lib/ApiControls";
import { QueryDemo } from "@/app/_lib/QueryDemo";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

function Demo({ LiveVisitors }: { LiveVisitors: ComponentType }) {
   return (
      <div>
         <QueryDemo>
            <ApiControls />
            <LiveVisitors />
         </QueryDemo>
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo LiveVisitors={exported<ComponentType>(userModule, "LiveVisitors")} />;
}
