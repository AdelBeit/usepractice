import { useCallback, useEffect, useRef } from "react";

export function useDebouncedCallback<A extends unknown[]>(fn: (...args: A) => void, ms: number) {
   const fnRef = useRef(fn);
   const delayRef = useRef(ms);
   const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
   const pending = useRef<A | null>(null);

   useEffect(() => {
      fnRef.current = fn;
      delayRef.current = ms;
   });

   const cancel = useCallback(() => {
      clearTimeout(timer.current);
      pending.current = null;
   }, []);

   const flush = useCallback(() => {
      const args = pending.current;
      cancel();
      if (args) fnRef.current(...args);
   }, [cancel]);

   const run = useCallback(
      (...args: A) => {
         clearTimeout(timer.current);
         pending.current = args;
         timer.current = setTimeout(flush, delayRef.current);
      },
      [flush],
   );

   useEffect(() => cancel, [cancel]);

   return { run, cancel, flush };
}
