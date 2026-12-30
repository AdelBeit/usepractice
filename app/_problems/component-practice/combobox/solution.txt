import { useId, useState } from "react";
import type { KeyboardEvent } from "react";

export function Combobox({ label, options }: { label: string; options: string[] }) {
   const id = useId();
   const listId = `${id}-list`;
   const [query, setQuery] = useState("");
   const [open, setOpen] = useState(false);
   const [activeIndex, setActiveIndex] = useState(0);

   const matches = options.filter((option) => option.toLowerCase().includes(query.toLowerCase()));

   function pick(option: string) {
      setQuery(option);
      setOpen(false);
   }

   function move(step: number) {
      if (!open) {
         setOpen(true);
      } else if (matches.length > 0) {
         setActiveIndex((prev) => (prev + step + matches.length) % matches.length);
      }
   }

   function onKeyDown(event: KeyboardEvent) {
      if (event.key === "ArrowDown") {
         event.preventDefault();
         move(1);
      } else if (event.key === "ArrowUp") {
         event.preventDefault();
         move(-1);
      } else if (event.key === "Enter" && open && matches[activeIndex]) {
         event.preventDefault();
         pick(matches[activeIndex]);
      } else if (event.key === "Escape") {
         setOpen(false);
      }
   }

   return (
      <div className="grid gap-1">
         <label htmlFor={id}>{label}</label>
         <input
            id={id}
            role="combobox"
            aria-expanded={open}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={open && matches.length > 0 ? `${id}-option-${activeIndex}` : undefined}
            value={query}
            onChange={(event) => {
               setQuery(event.target.value);
               setActiveIndex(0);
               setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onBlur={() => setOpen(false)}
            onKeyDown={onKeyDown}
         />
         {open &&
            (matches.length === 0 ? (
               <p>No results</p>
            ) : (
               <ul id={listId} role="listbox" aria-label={label}>
                  {matches.map((option, index) => (
                     <li
                        key={option}
                        id={`${id}-option-${index}`}
                        role="option"
                        aria-selected={index === activeIndex}
                        className={index === activeIndex ? "bg-current/10" : undefined}
                        // Keeps focus in the input so blur does not close the list before the click lands.
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => pick(option)}
                     >
                        {option}
                     </li>
                  ))}
               </ul>
            ))}
      </div>
   );
}
