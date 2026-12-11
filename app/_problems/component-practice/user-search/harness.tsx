"use client";

import type { ComponentType } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type User = { id: string; firstName: string; lastName: string };
type UserSearchProps = { users: User[] };

const USERS: User[] = [
   { id: "1", firstName: "Ada", lastName: "Lovelace" },
   { id: "2", firstName: "Alan", lastName: "Turing" },
   { id: "3", firstName: "Grace", lastName: "Hopper" },
   { id: "4", firstName: "Linus", lastName: "Torvalds" },
];

function Demo({ UserSearch }: { UserSearch: ComponentType<UserSearchProps> }) {
   return <UserSearch users={USERS} />;
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return (
      <div>
         <Demo UserSearch={exported<ComponentType<UserSearchProps>>(userModule, "UserSearch")} />
      </div>
   );
}
