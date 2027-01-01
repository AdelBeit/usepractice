import { useState } from "react";

export function AddChildButton({ onClick }: { onClick: () => void }) {
   return (
      <button type="button" onClick={onClick}>
         Add child
      </button>
   );
}

export function Child() {
   return <p>I am a child</p>;
}

export function Parent() {
   const [count, setCount] = useState(0);

   return (
      <div>
         <AddChildButton onClick={() => setCount((prev) => prev + 1)} />
         {Array.from({ length: count }, (_, index) => (
            <Child key={index} />
         ))}
      </div>
   );
}
