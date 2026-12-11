"use client";

import { useState } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type LongPressHandlers = {
   onMouseDown: () => void;
   onMouseUp: () => void;
   onMouseLeave: () => void;
   onTouchStart: () => void;
   onTouchEnd: () => void;
   onTouchCancel: () => void;
};
type UseLongPress = (callback: () => void, options?: { delay?: number }) => LongPressHandlers;

function Demo({ useLongPress }: { useLongPress: UseLongPress }) {
   const [count, setCount] = useState(0);
   const handlers = useLongPress(() => setCount((n) => n + 1), { delay: 600 });
   return (
      <div className="grid gap-3">
         <button type="button" {...handlers}>Hold me for 600 ms</button>
         <p>Long presses: {count}</p>
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return (
      <div>
         <Demo useLongPress={exported<UseLongPress>(userModule, "useLongPress")} />
      </div>
   );
}
