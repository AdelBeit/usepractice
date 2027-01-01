"use client";

import { useState } from "react";
import { RenderCounter } from "@/app/_lib/RenderCounter";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type Store<T> = {
   getState: () => T;
   setState: (partial: Partial<T> | ((prev: T) => Partial<T>)) => void;
   subscribe: (listener: () => void) => () => void;
};

type CounterState = { a: number; b: number };
type CreateStore = <T extends object>(initial: T) => Store<T>;
type UseStore = <T extends object, S>(store: Store<T>, selector: (state: T) => S) => S;

type CounterProps = { store: Store<CounterState>; useStore: UseStore };

function CounterA({ store, useStore }: CounterProps) {
   const a = useStore(store, (s) => s.a);
   return (
      <p>
         A: {a}{" "}
         <button type="button" onClick={() => store.setState((s) => ({ a: s.a + 1 }))}>+1 A</button>
      </p>
   );
}

function CounterB({ store, useStore }: CounterProps) {
   const b = useStore(store, (s) => s.b);
   return (
      <p>
         B: {b}{" "}
         <button type="button" onClick={() => store.setState({ b: b + 1 })}>+1 B</button>
      </p>
   );
}

function Demo({ createStore, useStore }: { createStore: CreateStore; useStore: UseStore }) {
   const [store] = useState(() => createStore<CounterState>({ a: 0, b: 0 }));
   return (
      <div>
         <div className="grid gap-3">
            <RenderCounter label="Counter A renders">
               <CounterA store={store} useStore={useStore} />
            </RenderCounter>
            <RenderCounter label="Counter B renders">
               <CounterB store={store} useStore={useStore} />
            </RenderCounter>
            <div className="flex gap-2">
               <button type="button" onClick={() => store.setState({ a: 1 })}>Set A to 1 (no-op when already 1)</button>
               <button type="button" onClick={() => console.log(store.getState())}>Log state</button>
            </div>
         </div>
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return (
      <Demo
         createStore={exported<CreateStore>(userModule, "createStore")}
         useStore={exported<UseStore>(userModule, "useStore")}
      />
   );
}
