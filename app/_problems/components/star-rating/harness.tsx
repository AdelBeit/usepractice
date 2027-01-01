"use client";

import type { ComponentType } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type StarRatingProps = { max?: number; onChange?: (value: number) => void };
type StarRatingComponent = ComponentType<StarRatingProps>;

function Demo({ StarRating }: { StarRating: StarRatingComponent }) {
   return (
      <div>
         <div className="grid gap-6">
            <StarRating />
            <StarRating max={10} onChange={(value) => console.log("rating", value)} />
         </div>
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo StarRating={exported<StarRatingComponent>(userModule, "StarRating")} />;
}
