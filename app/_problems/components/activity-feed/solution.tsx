import { useState } from "react";

export type Activity =
   | { id: string; kind: "comment"; author: string; text: string }
   | { id: string; kind: "like"; author: string; postTitle: string }
   | { id: string; kind: "follow"; author: string }
   | { id: string; kind: "upload"; author: string; count: number };

export type ActivityKind = Activity["kind"];

const LABELS: Record<ActivityKind, string> = { comment: "Comments", like: "Likes", follow: "Follows", upload: "Uploads" };
const KINDS: ActivityKind[] = ["comment", "like", "follow", "upload"];

function assertNever(value: never): never {
   throw new Error(`Unhandled activity: ${JSON.stringify(value)}`);
}

export function describe(activity: Activity): string {
   switch (activity.kind) {
      case "comment":
         return `${activity.author} commented: ${activity.text}`;
      case "like":
         return `${activity.author} liked "${activity.postTitle}"`;
      case "follow":
         return `${activity.author} followed you`;
      case "upload":
         return `${activity.author} uploaded ${activity.count} ${activity.count === 1 ? "file" : "files"}`;
      default:
         return assertNever(activity);
   }
}

export function selectKind<K extends ActivityKind>(activities: Activity[], kind: K): Extract<Activity, { kind: K }>[] {
   return activities.filter((activity): activity is Extract<Activity, { kind: K }> => activity.kind === kind);
}

export function ActivityFeed({ activities }: { activities: Activity[] }) {
   const [kind, setKind] = useState<ActivityKind | "all">("all");
   const visible = kind === "all" ? activities : selectKind(activities, kind);

   return (
      <div>
         <div className="flex flex-wrap gap-2">
            <button type="button" aria-pressed={kind === "all"} onClick={() => setKind("all")}>
               All ({activities.length})
            </button>
            {KINDS.map((option) => (
               <button key={option} type="button" aria-pressed={kind === option} onClick={() => setKind(option)}>
                  {LABELS[option]} ({selectKind(activities, option).length})
               </button>
            ))}
         </div>
         {visible.length === 0 ? (
            <p>No activity</p>
         ) : (
            <ul>
               {visible.map((activity) => (
                  <li key={activity.id}>{describe(activity)}</li>
               ))}
            </ul>
         )}
      </div>
   );
}

function typeChecks(activities: Activity[]) {
   const [like] = selectKind(activities, "like");
   void like.postTitle;
   // @ts-expect-error a like has no text
   void like.text;
   const [comment] = selectKind(activities, "comment");
   void comment.text.length;
   // @ts-expect-error "share" is not a kind
   selectKind(activities, "share");
}
void typeChecks;
