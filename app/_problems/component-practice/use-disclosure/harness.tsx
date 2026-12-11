"use client";

import { useEffect, useRef } from "react";
import { RenderCounter } from "@/app/_lib/RenderCounter";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type DisclosureHandlers = { open: () => void; close: () => void; toggle: () => void };
type UseDisclosure = (initialState?: boolean) => [boolean, DisclosureHandlers];

function Demo({ useDisclosure }: { useDisclosure: UseDisclosure }) {
   const [isOpen, { open, close, toggle }] = useDisclosure(false);

   const previousToggle = useRef(toggle);
   useEffect(() => {
      if (previousToggle.current !== toggle) console.log("toggle identity changed, it should stay the same");
      previousToggle.current = toggle;
   });

   return (
      <div className="grid gap-3">
         <p>Panel is {isOpen ? "open" : "closed"}.</p>
         <div className="flex gap-2">
            <button type="button" onClick={open}>Open</button>
            <button type="button" onClick={close}>Close</button>
            <button type="button" onClick={toggle}>Toggle</button>
         </div>
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return (
      <div>
         <RenderCounter label="Renders">
            <Demo useDisclosure={exported<UseDisclosure>(userModule, "useDisclosure")} />
         </RenderCounter>
      </div>
   );
}
