import { createContext, useContext, useEffect, useState, useSyncExternalStore } from "react";
import type { ReactNode } from "react";

function createStore<T>(initial: T) {
   let value = initial;
   const listeners = new Set<() => void>();

   return {
      get: () => value,
      set(next: T) {
         if (Object.is(value, next)) return;
         value = next;
         listeners.forEach((listener) => listener());
      },
      subscribe(listener: () => void) {
         listeners.add(listener);
         return () => {
            listeners.delete(listener);
         };
      },
   };
}

export function createSelectorContext<T>() {
   const StoreContext = createContext<ReturnType<typeof createStore<T>> | null>(null);

   function Provider({ value, children }: { value: T; children: ReactNode }) {
      const [store] = useState(() => createStore(value));

      useEffect(() => {
         store.set(value);
      }, [store, value]);

      return <StoreContext value={store}>{children}</StoreContext>;
   }

   function useSelector<S>(selector: (value: T) => S): S {
      const store = useContext(StoreContext);
      if (!store) throw new Error("useSelector must be used inside a Provider");
      return useSyncExternalStore(store.subscribe, () => selector(store.get()));
   }

   return { Provider, useSelector };
}
