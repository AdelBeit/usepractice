"use client";

import type { ComponentType } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

function Demo({ ChatBox }: { ChatBox: ComponentType }) {
   return (
      <div>
         <ChatBox />
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo ChatBox={exported<ComponentType>(userModule, "ChatBox")} />;
}
