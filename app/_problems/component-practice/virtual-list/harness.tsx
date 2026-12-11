"use client";

import { useState } from "react";
import type { ComponentType } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type VirtualListProps = {
   items: string[];
   itemHeight: number;
   height: number;
   overscan?: number;
};

const ITEMS = Array.from({ length: 10_000 }, (_, i) => `Item ${i + 1}`);

function Demo({ VirtualList }: { VirtualList: ComponentType<VirtualListProps> }) {
   const [rendered, setRendered] = useState<number | null>(null);
   return (
      <div className="grid gap-4">
         <VirtualList items={ITEMS} itemHeight={30} height={300} />
         <div className="flex items-center gap-3">
            <button type="button" onClick={() => setRendered(document.querySelectorAll('[role="listitem"]').length)}>
               Count rendered rows
            </button>
            {rendered !== null ? <span>{rendered} rows in the DOM</span> : null}
         </div>
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return (
      <div>
         <Demo VirtualList={exported<ComponentType<VirtualListProps>>(userModule, "VirtualList")} />
      </div>
   );
}
