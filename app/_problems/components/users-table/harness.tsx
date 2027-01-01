"use client";

import type { ComponentType } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type User = { id: string; name: string; age: number; job: string };
type UsersTableProps = { users: User[] };

const USERS: User[] = [
   { id: "1", name: "Grace", age: 36, job: "Engineer" },
   { id: "2", name: "Alan", age: 41, job: "Researcher" },
   { id: "3", name: "Ada", age: 29, job: "Mathematician" },
   { id: "4", name: "Linus", age: 52, job: "Maintainer" },
];

function Demo({ UsersTable }: { UsersTable: ComponentType<UsersTableProps> }) {
   return <UsersTable users={USERS} />;
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return (
      <div>
         <Demo UsersTable={exported<ComponentType<UsersTableProps>>(userModule, "UsersTable")} />
      </div>
   );
}
