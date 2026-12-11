"use client";

import type { ComponentType } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type ReorderListProps = { initialItems: string[] };

function Demo({ ReorderList }: { ReorderList: ComponentType<ReorderListProps> }) {
   return (
      <div>
         <ReorderList initialItems={["Apple", "Banana", "Cherry", "Date"]} />
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo ReorderList={exported<ComponentType<ReorderListProps>>(userModule, "ReorderList")} />;
}
