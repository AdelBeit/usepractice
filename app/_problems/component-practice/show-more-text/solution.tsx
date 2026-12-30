import { useState } from "react";

export function ShowMoreText({ text, limit = 100 }: { text: string; limit?: number }) {
   // Storing the expanded text (not a boolean) collapses it again when the text prop changes.
   const [expandedText, setExpandedText] = useState<string | null>(null);

   if (text.length <= limit) return <p>{text}</p>;

   const expanded = expandedText === text;

   return (
      <div>
         <p>{expanded ? text : `${text.slice(0, limit).trim()}…`}</p>
         <button type="button" aria-expanded={expanded} onClick={() => setExpandedText(expanded ? null : text)}>
            {expanded ? "Show less" : "Show more"}
         </button>
      </div>
   );
}
