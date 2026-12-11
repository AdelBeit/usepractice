import { useSyncExternalStore } from "react";

export type Store<T> = {
   getState: () => T;
   setState: (partial: Partial<T> | ((prev: T) => Partial<T>)) => void;
   subscribe: (listener: () => void) => () => void;
};

export function createStore<T extends object>(initial: T): Store<T> {
   let state = initial;
   const listeners = new Set<() => void>();

   return {
      getState: () => state,
      setState: (partial) => {
         const patch = typeof partial === "function" ? partial(state) : partial;
         const changed = (Object.keys(patch) as (keyof T)[]).some((key) => !Object.is(state[key], patch[key]));
         if (!changed) return;
         state = { ...state, ...patch };
         // Iterate a copy so a listener can unsubscribe mid-notification.
         [...listeners].forEach((listener) => listener());
      },
      subscribe: (listener) => {
         listeners.add(listener);
         return () => {
            listeners.delete(listener);
         };
      },
   };
}

export function useStore<T extends object, S>(store: Store<T>, selector: (state: T) => S): S {
   return useSyncExternalStore(store.subscribe, () => selector(store.getState()));
}
