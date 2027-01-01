"use client";

import type { ComponentType } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

function Demo({ DynamicPictureSize }: { DynamicPictureSize: ComponentType }) {
   return (
      <div>
         <DynamicPictureSize />
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo DynamicPictureSize={exported<ComponentType>(userModule, "DynamicPictureSize")} />;
}
