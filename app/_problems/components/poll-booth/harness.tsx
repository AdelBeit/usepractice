"use client";

import type { ComponentType } from "react";
import { ApiControls } from "@/app/_lib/ApiControls";
import { QueryDemo } from "@/app/_lib/QueryDemo";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

function Demo({ PollBooth }: { PollBooth: ComponentType }) {
   return (
      <div>
         <QueryDemo>
            <ApiControls />
            <PollBooth />
         </QueryDemo>
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo PollBooth={exported<ComponentType>(userModule, "PollBooth")} />;
}
