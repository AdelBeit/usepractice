"use client";

import type { ComponentType } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type GuessTheNumberProps = { targetNumber: number };

function Demo({ GuessTheNumber }: { GuessTheNumber: ComponentType<GuessTheNumberProps> }) {
   return (
      <div>
         <GuessTheNumber targetNumber={4200} />
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo GuessTheNumber={exported<ComponentType<GuessTheNumberProps>>(userModule, "GuessTheNumber")} />;
}
