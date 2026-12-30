import { useEffect, useRef } from "react";
import type { RefObject } from "react";

export function useClickOutside<T extends HTMLElement>(handler: () => void): RefObject<T | null> {
   const ref = useRef<T>(null);
   const handlerRef = useRef(handler);

   useEffect(() => {
      handlerRef.current = handler;
   });

   useEffect(() => {
      const onClick = (event: MouseEvent) => {
         if (event.target instanceof Node && !ref.current?.contains(event.target)) handlerRef.current();
      };
      document.addEventListener("click", onClick);
      return () => document.removeEventListener("click", onClick);
   }, []);

   return ref;
}
