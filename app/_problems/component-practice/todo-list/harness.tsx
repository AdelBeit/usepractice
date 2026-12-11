"use client";

import type { ComponentType } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

function Demo({ TodoList }: { TodoList: ComponentType }) {
   return (
      <div>
         <TodoList />
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo TodoList={exported<ComponentType>(userModule, "TodoList")} />;
}
