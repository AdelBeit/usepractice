import { useState } from "react";

export type CounterOptions = { min?: number; max?: number };
export type CounterHandlers = {
   increment: () => void;
   decrement: () => void;
   set: (value: number) => void;
   reset: () => void;
};

export function useCounter(initialValue = 0, options: CounterOptions = {}): [number, CounterHandlers] {
   const { min = -Infinity, max = Infinity } = options;
   const clamp = (value: number) => Math.min(Math.max(value, min), max);
   const [count, setCount] = useState(() => clamp(initialValue));

   return [
      count,
      {
         increment: () => setCount((current) => clamp(current + 1)),
         decrement: () => setCount((current) => clamp(current - 1)),
         set: (value) => setCount(clamp(value)),
         reset: () => setCount(clamp(initialValue)),
      },
   ];
}
