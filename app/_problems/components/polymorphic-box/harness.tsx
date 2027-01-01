"use client";

import { useRef, useState } from "react";
import type { ComponentType, ReactNode } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type BoxComponent = ComponentType<Record<string, unknown>>;

function Card({ title, children, ...rest }: { title: string; children?: ReactNode }) {
   return (
      <section {...rest}>
         <h3 className="font-semibold">{title}</h3>
         {children}
      </section>
   );
}

function Demo({ Box }: { Box: BoxComponent }) {
   const inputRef = useRef<HTMLInputElement>(null);
   const [clicks, setClicks] = useState(0);

   return (
      <div className="grid gap-4">
         <Box padding="lg" className="border">A div with large padding</Box>
         <Box as="a" href="#top" padding="none" className="underline">An anchor with none</Box>
         <Box as="button" type="button" onClick={() => setClicks((count) => count + 1)}>
            Clicked {clicks}
         </Box>
         <Box as="section" aria-label="Notes" style={{ background: "#e5e7eb", color: "#111827" }}>
            A section with its own style
         </Box>
         <Box as={Card} title="Card title" padding="sm" className="border">A custom component</Box>
         <div className="flex gap-2">
            <Box as="input" ref={inputRef} aria-label="Name" />
            <button type="button" onClick={() => inputRef.current?.focus()}>Focus input</button>
         </div>
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo Box={exported<BoxComponent>(userModule, "Box")} />;
}
