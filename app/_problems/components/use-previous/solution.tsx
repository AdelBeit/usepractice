import { useState } from "react";

type History<T> = { current: T; previous: T | undefined };

export function usePrevious<T>(value: T): T | undefined {
   const [history, setHistory] = useState<History<T>>({ current: value, previous: undefined });

   // Setting state while rendering is fine behind a check: React renders again at once, before showing anything.
   if (!Object.is(value, history.current)) {
      setHistory({ current: value, previous: history.current });
   }

   return history.previous;
}
