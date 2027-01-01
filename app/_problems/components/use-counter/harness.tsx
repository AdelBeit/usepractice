"use client";

import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type CounterOptions = { min?: number; max?: number };
type CounterHandlers = {
   increment: () => void;
   decrement: () => void;
   set: (value: number) => void;
   reset: () => void;
};
type UseCounter = (initialValue?: number, options?: CounterOptions) => [number, CounterHandlers];

function Demo({ useCounter }: { useCounter: UseCounter }) {
   const [count, { increment, decrement, set, reset }] = useCounter(5, { min: 0, max: 10 });
   return (
      <div className="grid gap-3">
         <p>Count: {count} (min 0, max 10)</p>
         <div className="flex flex-wrap gap-2">
            <button type="button" onClick={increment}>+1</button>
            <button type="button" onClick={decrement}>-1</button>
            <button type="button" onClick={() => set(99)}>Set 99</button>
            <button type="button" onClick={() => set(-5)}>Set -5</button>
            <button type="button" onClick={reset}>Reset</button>
         </div>
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return (
      <div>
         <Demo useCounter={exported<UseCounter>(userModule, "useCounter")} />
      </div>
   );
}
