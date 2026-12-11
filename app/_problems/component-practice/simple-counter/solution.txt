import { useState } from "react";

export function SimpleCounter() {
   const [value, setValue] = useState(0);

   return (
      <div>
         <p>Value is {value}</p>
         <button type="button" onClick={() => setValue((current) => current + 1)}>
            Plus
         </button>
         <button type="button" onClick={() => setValue((current) => current - 1)}>
            Minus
         </button>
      </div>
   );
}
