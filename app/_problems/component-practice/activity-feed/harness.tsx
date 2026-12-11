"use client";

import type { ComponentType } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type Activity =
   | { id: string; kind: "comment"; author: string; text: string }
   | { id: string; kind: "like"; author: string; postTitle: string }
   | { id: string; kind: "follow"; author: string }
   | { id: string; kind: "upload"; author: string; count: number };

const ACTIVITIES: Activity[] = [
   { id: "1", kind: "comment", author: "Ada", text: "nice work" },
   { id: "2", kind: "like", author: "Alan", postTitle: "Hooks" },
   { id: "3", kind: "upload", author: "Grace", count: 1 },
   { id: "4", kind: "comment", author: "Linus", text: "ship it" },
   { id: "5", kind: "upload", author: "Ada", count: 3 },
];

function Demo({ ActivityFeed }: { ActivityFeed: ComponentType<{ activities: Activity[] }> }) {
   return (
      <div className="grid gap-8">
         <ActivityFeed activities={ACTIVITIES} />
         <ActivityFeed activities={[]} />
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo ActivityFeed={exported<ComponentType<{ activities: Activity[] }>>(userModule, "ActivityFeed")} />;
}
