import { useEffect, useRef } from "react";

export type EventBus<Events extends Record<string, unknown>> = {
   on: <K extends keyof Events>(event: K, handler: (payload: Events[K]) => void) => () => void;
   emit: <K extends keyof Events>(event: K, payload: Events[K]) => void;
};

export function createEventBus<Events extends Record<string, unknown>>(): EventBus<Events> {
   // Arrays are replaced, never mutated, so an emit in progress keeps iterating its own snapshot.
   const handlers: { [K in keyof Events]?: ((payload: Events[K]) => void)[] } = {};

   return {
      on(event, handler) {
         handlers[event] = [...(handlers[event] ?? []), handler];
         return () => {
            handlers[event] = (handlers[event] ?? []).filter((existing) => existing !== handler);
         };
      },
      emit(event, payload) {
         for (const handler of handlers[event] ?? []) handler(payload);
      },
   };
}

export function useEvent<Events extends Record<string, unknown>, K extends keyof Events>(
   bus: EventBus<Events>,
   event: K,
   handler: (payload: Events[K]) => void,
): void {
   const handlerRef = useRef(handler);

   useEffect(() => {
      handlerRef.current = handler;
   });

   useEffect(() => bus.on(event, (payload) => handlerRef.current(payload)), [bus, event]);
}
