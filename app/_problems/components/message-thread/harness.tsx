"use client";

import type { ComponentType } from "react";
import { ApiControls } from "@/app/_lib/ApiControls";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

function Demo({ MessageThread }: { MessageThread: ComponentType }) {
   return (
      <div>
         <>
            <ApiControls />
            <MessageThread />
         </>
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo MessageThread={exported<ComponentType>(userModule, "MessageThread")} />;
}
