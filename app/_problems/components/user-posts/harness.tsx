"use client";

import type { ComponentType } from "react";
import { ApiControls } from "@/app/_lib/ApiControls";
import { QueryDemo } from "@/app/_lib/QueryDemo";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

function Demo({ UserPosts }: { UserPosts: ComponentType }) {
   return (
      <QueryDemo>
         <ApiControls />
         <UserPosts />
      </QueryDemo>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return (
      <div>
         <Demo UserPosts={exported<ComponentType>(userModule, "UserPosts")} />
      </div>
   );
}
