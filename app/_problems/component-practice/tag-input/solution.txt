import { useState } from "react";
import type { KeyboardEvent } from "react";

export type TagInputProps = {
   initialTags?: string[];
   max?: number;
   onChange?: (tags: string[]) => void;
};

export function TagInput({ initialTags = [], max = 5, onChange }: TagInputProps) {
   const [tags, setTags] = useState(initialTags);
   const [text, setText] = useState("");

   const updateTags = (next: string[]) => {
      setTags(next);
      onChange?.(next);
   };

   const addTag = () => {
      const tag = text.trim().toLowerCase();
      if (tag && !tags.includes(tag)) updateTags([...tags, tag]);
      setText("");
   };

   const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
      if (event.key === "Enter" || event.key === ",") {
         event.preventDefault();
         addTag();
      } else if (event.key === "Backspace" && text === "" && tags.length > 0) {
         updateTags(tags.slice(0, -1));
      }
   };

   const full = tags.length >= max;

   return (
      <div>
         <ul>
            {tags.map((tag) => (
               <li key={tag}>
                  {tag}
                  <button type="button" aria-label={`Remove ${tag}`} onClick={() => updateTags(tags.filter((item) => item !== tag))}>
                     ×
                  </button>
               </li>
            ))}
         </ul>
         <label>
            Add tag
            <input value={text} disabled={full} onChange={(event) => setText(event.target.value)} onKeyDown={handleKeyDown} />
         </label>
         {full && <p>Limit of {max} tags reached</p>}
      </div>
   );
}
