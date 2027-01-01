"use client";

import type { ComponentType } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type Purchase = { day: string; amount: number };
type SpendingInfoComponent = ComponentType<{ purchases: Purchase[] }>;

const PURCHASES: Purchase[] = [
   { day: "2020-06-01", amount: 500 },
   { day: "2020-05-15", amount: 1000 },
   { day: "2020-05-15", amount: 250 },
];

function Demo({ SpendingInfo }: { SpendingInfo: SpendingInfoComponent }) {
   return (
      <div>
         <div className="grid gap-6">
            <SpendingInfo purchases={PURCHASES} />
            <SpendingInfo purchases={[]} />
         </div>
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo SpendingInfo={exported<SpendingInfoComponent>(userModule, "SpendingInfo")} />;
}
