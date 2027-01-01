"use client";

import type { ComponentType } from "react";
import { ApiControls } from "@/app/_lib/ApiControls";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

function Demo({ FeedbackForm }: { FeedbackForm: ComponentType }) {
   return (
      <div>
         <>
            <ApiControls />
            <FeedbackForm />
         </>
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo FeedbackForm={exported<ComponentType>(userModule, "FeedbackForm")} />;
}
