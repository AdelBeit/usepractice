"use client";

import type { RefObject } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type UseSize = <T extends HTMLElement>() => { ref: RefObject<T | null>; width: number; height: number };

function Demo({ useSize }: { useSize: UseSize }) {
   const { ref, width, height } = useSize<HTMLDivElement>();
   return (
      <div className="grid gap-3">
         <div ref={ref} className="h-32 w-64 resize overflow-auto rounded border border-current/40 p-3">
            Drag the corner to resize me
         </div>
         <p>{Math.round(width)} x {Math.round(height)}</p>
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return (
      <div>
         <Demo useSize={exported<UseSize>(userModule, "useSize")} />
      </div>
   );
}
