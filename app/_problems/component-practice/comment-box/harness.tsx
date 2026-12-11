"use client";

import type { ComponentType } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

function Demo({ CommentBox }: { CommentBox: ComponentType }) {
   return (
      <div>
         <CommentBox />
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo CommentBox={exported<ComponentType>(userModule, "CommentBox")} />;
}
