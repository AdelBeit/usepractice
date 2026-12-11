import { useEffect, useRef } from "react";

export function useInterval(onTick: () => void, delayMs: number | null) {
   const onTickRef = useRef(onTick);

   useEffect(() => {
      onTickRef.current = onTick;
   });

   useEffect(() => {
      if (delayMs === null) return;
      const id = setInterval(() => onTickRef.current(), delayMs);
      return () => clearInterval(id);
   }, [delayMs]);
}
