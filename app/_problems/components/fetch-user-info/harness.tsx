"use client";

import { useState } from "react";
import type { ComponentType } from "react";
import { ApiControls } from "@/app/_lib/ApiControls";
import { QueryDemo } from "@/app/_lib/QueryDemo";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type UsersProps = { ids: string[] };

function Demo({ Users }: { Users: ComponentType<UsersProps> }) {
   const [ids, setIds] = useState(["u1", "u2", "u3"]);
   return (
      <div className="grid gap-4">
         <div className="flex gap-2">
            <button type="button" onClick={() => setIds((list) => [...list, `u${list.length + 1}`])}>Add next id</button>
            <button type="button" onClick={() => setIds((list) => [...list, "nope"])}>Add a bad id</button>
         </div>
         <Users ids={ids} />
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return (
      <div>
         <QueryDemo>
            <ApiControls />
            <Demo Users={exported<ComponentType<UsersProps>>(userModule, "Users")} />
         </QueryDemo>
      </div>
   );
}
