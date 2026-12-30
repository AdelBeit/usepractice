import { useState } from "react";

const CHANNELS = ["Red", "Green", "Blue"];

export function CreateColor() {
   const [values, setValues] = useState(["0", "0", "0"]);

   function update(index: number, value: string) {
      setValues((prev) => prev.map((current, i) => (i === index ? value : current)));
   }

   const [red, green, blue] = values.map(Number);

   return (
      <div className="grid gap-4">
         {CHANNELS.map((channel, index) => (
            <label key={channel} className="grid gap-1">
               {channel}
               <input type="number" min={0} max={255} value={values[index]} onChange={(event) => update(index, event.target.value)} />
            </label>
         ))}
         <div aria-label="square" className="size-24 border border-current/30" style={{ backgroundColor: `rgb(${red}, ${green}, ${blue})` }} />
      </div>
   );
}
