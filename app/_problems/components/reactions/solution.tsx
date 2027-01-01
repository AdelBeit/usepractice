import { useState } from "react";

const REACTIONS = [
   { name: "Like", emoji: "👍" },
   { name: "Dislike", emoji: "👎" },
   { name: "Cry", emoji: "😭" },
   { name: "Laugh", emoji: "😆" },
];

export function Reactions() {
   const [counts, setCounts] = useState<Record<string, number>>({});

   const summary = REACTIONS.filter(({ emoji }) => counts[emoji])
      .map(({ emoji }) => `${emoji} ${counts[emoji]}`)
      .join(", ");

   return (
      <div className="grid gap-3">
         <div className="flex gap-2">
            {REACTIONS.map(({ name, emoji }) => (
               <button
                  key={emoji}
                  type="button"
                  onClick={() => setCounts((current) => ({ ...current, [emoji]: (current[emoji] ?? 0) + 1 }))}
               >
                  {name} {emoji}
               </button>
            ))}
         </div>
         <p>{summary || "No reactions yet."}</p>
      </div>
   );
}
