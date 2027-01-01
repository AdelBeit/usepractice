import { useEffect, useRef } from "react";

export type LongPressHandlers = {
   onMouseDown: () => void;
   onMouseUp: () => void;
   onMouseLeave: () => void;
   onTouchStart: () => void;
   onTouchEnd: () => void;
   onTouchCancel: () => void;
};

export function useLongPress(callback: () => void, options: { delay?: number } = {}): LongPressHandlers {
   const { delay = 500 } = options;
   const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

   const cancel = () => clearTimeout(timer.current);
   const start = () => {
      cancel();
      timer.current = setTimeout(callback, delay);
   };

   useEffect(() => cancel, []);

   return { onMouseDown: start, onMouseUp: cancel, onMouseLeave: cancel, onTouchStart: start, onTouchEnd: cancel, onTouchCancel: cancel };
}
