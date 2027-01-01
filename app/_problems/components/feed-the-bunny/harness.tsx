"use client";

import type { ComponentType } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type Bunny = { name: string; foodNeededPerDay: number };

function Demo({ FeedTheBunny }: { FeedTheBunny: ComponentType<{ bunny: Bunny }> }) {
   return (
      <div>
         <FeedTheBunny bunny={{ name: "Thumper", foodNeededPerDay: 20 }} />
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo FeedTheBunny={exported<ComponentType<{ bunny: Bunny }>>(userModule, "FeedTheBunny")} />;
}
