"use client";

import type { ComponentType } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type Review = { id: string; author: string; rating: 1 | 2 | 3 | 4 | 5; text: string; date: string };

const REVIEWS: Review[] = [
   { id: "r1", author: "Ada", rating: 5, text: "Fits perfectly.", date: "2024-03-05" },
   { id: "r2", author: "Alan", rating: 4, text: "Good, a bit warm.", date: "2024-02-11" },
   { id: "r3", author: "Grace", rating: 5, text: "Would buy again.", date: "2024-03-20" },
   { id: "r4", author: "Linus", rating: 2, text: "Zip broke in a week.", date: "2024-01-28" },
   { id: "r5", author: "Margaret", rating: 5, text: "Great value.", date: "2024-03-20" },
   { id: "r6", author: "Dennis", rating: 3, text: "Okay.", date: "2023-12-02" },
   { id: "r7", author: "Barbara", rating: 4, text: "Nice color.", date: "2024-02-27" },
   { id: "r8", author: "Ken", rating: 5, text: "Love it.", date: "2023-11-15" },
   { id: "r9", author: "Radia", rating: 1, text: "Arrived damaged.", date: "2024-04-01" },
   { id: "r10", author: "Tim", rating: 4, text: "Solid.", date: "2024-03-09" },
];

function Demo({ ReviewSummary }: { ReviewSummary: ComponentType<{ reviews: Review[] }> }) {
   return (
      <div className="grid gap-10">
         <ReviewSummary reviews={REVIEWS} />
         <ReviewSummary reviews={REVIEWS.slice(0, 1)} />
         <ReviewSummary reviews={[]} />
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo ReviewSummary={exported<ComponentType<{ reviews: Review[] }>>(userModule, "ReviewSummary")} />;
}
