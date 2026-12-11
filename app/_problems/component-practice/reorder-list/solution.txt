import { useEffect, useRef, useState } from "react";

export function ReorderList({ initialItems }: { initialItems: string[] }) {
   const [items, setItems] = useState(initialItems);
   const [message, setMessage] = useState("");
   const buttons = useRef(new Map<string, HTMLButtonElement | null>());
   const focusKey = useRef<string | null>(null);

   // Moving an item reorders the DOM nodes, which drops focus, so it is restored after the commit.
   useEffect(() => {
      if (focusKey.current) buttons.current.get(focusKey.current)?.focus();
      focusKey.current = null;
   }, [items]);

   function move(index: number, offset: -1 | 1) {
      const item = items[index];
      const newIndex = index + offset;
      const next = [...items];
      next.splice(index, 1);
      next.splice(newIndex, 0, item);

      let focusUp = offset === -1;
      if (newIndex === 0) focusUp = false;
      if (newIndex === items.length - 1) focusUp = true;
      focusKey.current = `${item}:${focusUp ? "up" : "down"}`;

      setItems(next);
      setMessage(`Moved ${item} to position ${newIndex + 1} of ${items.length}`);
   }

   const register = (key: string) => (button: HTMLButtonElement | null) => {
      buttons.current.set(key, button);
   };

   return (
      <div>
         <ol>
            {items.map((item, index) => (
               <li key={item} className="flex items-center gap-2">
                  {item}
                  <button
                     ref={register(`${item}:up`)}
                     type="button"
                     aria-label={`Move ${item} up`}
                     disabled={index === 0}
                     onClick={() => move(index, -1)}
                  >
                     ▲
                  </button>
                  <button
                     ref={register(`${item}:down`)}
                     type="button"
                     aria-label={`Move ${item} down`}
                     disabled={index === items.length - 1}
                     onClick={() => move(index, 1)}
                  >
                     ▼
                  </button>
               </li>
            ))}
         </ol>
         <p aria-live="polite" className="sr-only">
            {message}
         </p>
      </div>
   );
}
