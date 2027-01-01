"use client";

import type { ComponentType } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

function Demo({ MathCalculator }: { MathCalculator: ComponentType }) {
   return (
      <div>
         <MathCalculator />
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo MathCalculator={exported<ComponentType>(userModule, "MathCalculator")} />;
}
