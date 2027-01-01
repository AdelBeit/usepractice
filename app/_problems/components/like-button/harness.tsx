"use client";

import type { ComponentType } from "react";
import { ApiControls } from "@/app/_lib/ApiControls";
import { QueryDemo } from "@/app/_lib/QueryDemo";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type LikeButtonProps = { postId: string };

function Demo({ LikeButton }: { LikeButton: ComponentType<LikeButtonProps> }) {
   return (
      <div>
         <QueryDemo>
            <ApiControls />
            <LikeButton postId="post-1" />
         </QueryDemo>
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo LikeButton={exported<ComponentType<LikeButtonProps>>(userModule, "LikeButton")} />;
}
