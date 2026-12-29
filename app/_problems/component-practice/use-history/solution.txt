import { useCallback, useEffect, useRef, useState } from "react";

export type UseHistoryResult<T> = {
   state: T;
   set: (next: T | ((prev: T) => T)) => void;
   undo: () => void;
   redo: () => void;
   canUndo: boolean;
   canRedo: boolean;
   reset: () => void;
};

type History<T> = { past: T[]; present: T; future: T[] };

export function useHistory<T>(initial: T, limit = 50): UseHistoryResult<T> {
   const [first] = useState(initial);
   const [history, setHistory] = useState<History<T>>({ past: [], present: first, future: [] });

   const limitRef = useRef(limit);

   useEffect(() => {
      limitRef.current = limit;
   }, [limit]);

   const set = useCallback(
      (next: T | ((prev: T) => T)) => {
         const currentLimit = limitRef.current;
         setHistory((current) => {
            const present = typeof next === "function" ? (next as (prev: T) => T)(current.present) : next;
            if (Object.is(present, current.present)) return current;
            const past = [...current.past, current.present];
            return { past: past.slice(Math.max(past.length - currentLimit, 0)), present, future: [] };
         });
      },
      [],
   );

   const undo = useCallback(() => {
      setHistory((current) => {
         if (current.past.length === 0) return current;
         return {
            past: current.past.slice(0, -1),
            present: current.past[current.past.length - 1],
            future: [current.present, ...current.future],
         };
      });
   }, []);

   const redo = useCallback(() => {
      setHistory((current) => {
         if (current.future.length === 0) return current;
         return {
            past: [...current.past, current.present],
            present: current.future[0],
            future: current.future.slice(1),
         };
      });
   }, []);

   const reset = useCallback(() => setHistory({ past: [], present: first, future: [] }), [first]);

   return {
      state: history.present,
      set,
      undo,
      redo,
      canUndo: history.past.length > 0,
      canRedo: history.future.length > 0,
      reset,
   };
}
