import { useState } from "react";
import type { MouseEvent } from "react";

export function FocusableInputs() {
   const [ids, setIds] = useState<number[]>([]);
   const [count, setCount] = useState(0);

   function add() {
      setCount(count + 1);
      setIds([...ids, count + 1]);
   }

   function remove(event: MouseEvent<HTMLButtonElement>, id: number) {
      const row = event.currentTarget.closest("li");
      const neighbor = row?.nextElementSibling ?? row?.previousElementSibling;
      neighbor?.querySelector("input")?.focus();
      setIds(ids.filter((item) => item !== id));
   }

   return (
      <div className="grid gap-2">
         <ul className="grid gap-2">
            {ids.map((id) => (
               <li key={id} className="flex gap-2">
                  <label>
                     Input #{id} <input autoFocus />
                  </label>
                  <button type="button" onClick={(event) => remove(event, id)}>
                     -
                  </button>
               </li>
            ))}
         </ul>
         <button type="button" onClick={add}>
            +
         </button>
      </div>
   );
}
