import { useState } from "react";

export function RandomButton() {
   const [count, setCount] = useState(0);
   const [position, setPosition] = useState<{ left: number; top: number } | null>(null);

   function handleClick() {
      setCount(count + 1);
      setPosition({ left: Math.random() * 90, top: Math.random() * 90 });
   }

   return (
      <div>
         <p>Clicked: {count}</p>
         <button
            type="button"
            style={position ? { position: "fixed", left: `${position.left}vw`, top: `${position.top}vh` } : undefined}
            onClick={handleClick}
         >
            Click Me
         </button>
      </div>
   );
}
