"use client";

import type { ComponentType } from "react";
import { ApiControls } from "@/app/_lib/ApiControls";
import { QueryDemo } from "@/app/_lib/QueryDemo";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

function Demo({ PaginatedUsers }: { PaginatedUsers: ComponentType }) {
   return (
      <div>
         <QueryDemo>
            <ApiControls />
            <PaginatedUsers />
         </QueryDemo>
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo PaginatedUsers={exported<ComponentType>(userModule, "PaginatedUsers")} />;
}
