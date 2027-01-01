import { useState } from "react";

const MIN = 20;
const MAX = 500;
const toSize = (text: string) => Math.min(Math.max(Math.round(Number(text)) || MIN, MIN), MAX);

export function DynamicPictureSize() {
   const [width, setWidth] = useState("100");
   const [height, setHeight] = useState("100");

   return (
      <div className="grid gap-4">
         <label className="grid gap-1">
            Width
            <input type="number" min={MIN} max={MAX} value={width} onChange={(event) => setWidth(event.target.value)} />
         </label>
         <label className="grid gap-1">
            Height
            <input type="number" min={MIN} max={MAX} value={height} onChange={(event) => setHeight(event.target.value)} />
         </label>
         <img
            src={`https://picsum.photos/${toSize(width)}/${toSize(height)}`}
            width={toSize(width)}
            height={toSize(height)}
            alt="Random"
         />
      </div>
   );
}
