"use client";

import type { ComponentType, ReactElement, ReactNode } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type TooltipProps = {
   content: ReactNode;
   children: ReactElement;
   placement?: "top" | "bottom" | "left" | "right";
   align?: "start" | "center" | "end";
   delayMs?: number;
};

function Demo({ Tooltip }: { Tooltip: ComponentType<TooltipProps> }) {
   return (
      <div className="grid gap-8">
         <div className="flex flex-wrap gap-4">
            <Tooltip content="Top, centered"><button type="button">Top</button></Tooltip>
            <Tooltip content="Top, start" placement="top" align="start"><button type="button">Top start</button></Tooltip>
            <Tooltip content="Top, end" placement="top" align="end"><button type="button">Top end</button></Tooltip>
            <Tooltip content="Bottom" placement="bottom"><button type="button">Bottom</button></Tooltip>
            <Tooltip content="Left" placement="left"><button type="button">Left</button></Tooltip>
            <Tooltip content="Right" placement="right"><button type="button">Right</button></Tooltip>
         </div>
         <div className="flex flex-wrap items-center gap-4">
            <Tooltip content="Shown on focus" placement="right">
               <input aria-label="Email" placeholder="Email" />
            </Tooltip>
            <Tooltip content="No delay" delayMs={0}>
               <button type="button">Instant</button>
            </Tooltip>
         </div>
         <p>Scroll down. The last button sits at the bottom edge, so its tooltip should flip above it.</p>
         <div style={{ height: "100vh" }} />
         <div>
            <Tooltip content="There is no room below, so this flips above" placement="bottom">
               <button type="button">Bottom edge</button>
            </Tooltip>
         </div>
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo Tooltip={exported<ComponentType<TooltipProps>>(userModule, "Tooltip")} />;
}
