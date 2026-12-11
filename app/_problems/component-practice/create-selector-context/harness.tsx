"use client";

import { memo, useMemo, useState } from "react";
import type { ComponentType, ReactNode } from "react";
import { RenderCounter } from "@/app/_lib/RenderCounter";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type State = { count: number; name: string };

type SelectorContext<T> = {
   Provider: ComponentType<{ value: T; children: ReactNode }>;
   useSelector: <S>(selector: (value: T) => S) => S;
};
type CreateSelectorContext = <T>() => SelectorContext<T>;
type UseSelector = SelectorContext<State>["useSelector"];

function Count({ useSelector }: { useSelector: UseSelector }) {
   const count = useSelector((state) => state.count);
   return <p>Count: {String(count)}</p>;
}

function Name({ useSelector }: { useSelector: UseSelector }) {
   const name = useSelector((state) => state.name);
   return <p>Name: {String(name)}</p>;
}

// memo: only the context may re-render these, not their parent.
const Lines = memo(function Lines({ useSelector }: { useSelector: UseSelector }) {
   return (
      <>
         <RenderCounter label="Count renders">
            <Count useSelector={useSelector} />
         </RenderCounter>
         <RenderCounter label="Name renders">
            <Name useSelector={useSelector} />
         </RenderCounter>
      </>
   );
});

function Demo({ Provider, useSelector }: SelectorContext<State>) {
   const [state, setState] = useState<State>({ count: 0, name: "Ada" });
   return (
      <Provider value={state}>
         <div className="grid gap-3">
            <Lines useSelector={useSelector} />
            <div className="flex flex-wrap gap-2">
               <button type="button" onClick={() => setState((s) => ({ ...s, count: s.count + 1 }))}>Add 1 to count</button>
               <button type="button" onClick={() => setState((s) => ({ ...s, name: s.name === "Ada" ? "Grace" : "Ada" }))}>Change name</button>
               <button type="button" onClick={() => setState((s) => ({ ...s }))}>Set equal state</button>
            </div>
         </div>
      </Provider>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   const createSelectorContext = exported<CreateSelectorContext>(userModule, "createSelectorContext");
   const context = useMemo(() => createSelectorContext<State>(), [createSelectorContext]);
   return (
      <div>
         <Demo Provider={context.Provider} useSelector={context.useSelector} />
      </div>
   );
}
