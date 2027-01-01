"use client";

import type { ComponentType } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type Person = { name: string; role: string; age: number };
type SortableTableComponent = ComponentType<{ rows: Person[] }>;

const ROWS: Person[] = [
   { name: "Grace", role: "Engineer", age: 36 },
   { name: "Alan", role: "Researcher", age: 41 },
   { name: "Ada", role: "Engineer", age: 9 },
   { name: "Linus", role: "Maintainer", age: 28 },
   { name: "Margaret", role: "Engineer", age: 52 },
   { name: "dennis", role: "Researcher", age: 10 },
];

function Demo({ SortableTable }: { SortableTable: SortableTableComponent }) {
   return (
      <div>
         <SortableTable rows={ROWS} />
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo SortableTable={exported<SortableTableComponent>(userModule, "SortableTable")} />;
}
