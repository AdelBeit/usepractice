"use client";

import type { ComponentType } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type AccordionItem = { id: string; title: string; content: string };
type AccordionProps = { items: AccordionItem[]; multiple?: boolean };

const ITEMS = [
   { id: "what", title: "What is React?", content: "A library for building user interfaces out of components." },
   { id: "state", title: "What is state?", content: "Data that a component remembers between renders." },
   { id: "effect", title: "When do I need an effect?", content: "To synchronize with something outside React, like a timer or a subscription." },
];

function Demo({ Accordion }: { Accordion: ComponentType<AccordionProps> }) {
   return (
      <div>
         <div className="grid gap-8">
            <Accordion items={ITEMS} />
            <Accordion items={ITEMS} multiple />
         </div>
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo Accordion={exported<ComponentType<AccordionProps>>(userModule, "Accordion")} />;
}
