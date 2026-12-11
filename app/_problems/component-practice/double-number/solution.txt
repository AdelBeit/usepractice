import { useState } from "react";

export function DoubleNumber() {
   const [value, setValue] = useState("");

   return (
      <div className="grid gap-4">
         <label className="grid gap-1">
            Number
            <input type="number" value={value} onChange={(event) => setValue(event.target.value)} />
         </label>
         <p>Value is {(Number(value) || 0) * 2}</p>
      </div>
   );
}
