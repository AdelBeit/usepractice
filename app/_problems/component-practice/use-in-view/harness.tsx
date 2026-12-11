"use client";

import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type UseInViewOptions = { rootMargin?: string; once?: boolean };
type UseInView = <T extends Element>(options?: UseInViewOptions) => { ref: (node: T | null) => void; inView: boolean };

function Block({ useInView, title, once, rootMargin }: { useInView: UseInView; title: string; once?: boolean; rootMargin?: string }) {
   const { ref, inView } = useInView<HTMLDivElement>({ once, rootMargin });
   return (
      <div ref={ref} className="grid h-40 place-items-center rounded border border-current/30">
         {title}: {inView ? (once ? "Loaded" : "In view") : "Waiting"}
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   const useInView = exported<UseInView>(userModule, "useInView");
   return (
      <div>
         <div className="grid gap-4">
            <p>Scroll down.</p>
            <div style={{ height: "120vh" }} />
            <Block useInView={useInView} title="Plain block" />
            <div style={{ height: "60vh" }} />
            <Block useInView={useInView} title="Once block" once />
            <div style={{ height: "60vh" }} />
            <Block useInView={useInView} title="Early block (300px margin)" rootMargin="300px" />
            <div style={{ height: "80vh" }} />
         </div>
      </div>
   );
}
