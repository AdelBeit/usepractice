"use client";

import type { ComponentType } from "react";
import { ApiControls } from "@/app/_lib/ApiControls";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

function Demo({ SignUpForm }: { SignUpForm: ComponentType }) {
   return (
      <div>
         <>
            <ApiControls />
            <SignUpForm />
         </>
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo SignUpForm={exported<ComponentType>(userModule, "SignUpForm")} />;
}
