"use client";

import { useMemo, useState } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type Events = {
   login: { user: string };
   message: { from: string; text: string };
};

type EventBus<E extends Record<string, unknown>> = {
   on: <K extends keyof E>(event: K, handler: (payload: E[K]) => void) => () => void;
   emit: <K extends keyof E>(event: K, payload: E[K]) => void;
};
type CreateEventBus = <E extends Record<string, unknown>>() => EventBus<E>;
type UseEvent = <E extends Record<string, unknown>, K extends keyof E>(
   bus: EventBus<E>,
   event: K,
   handler: (payload: E[K]) => void,
) => void;

type PanelProps = { bus: EventBus<Events>; useEvent: UseEvent };

function MessagePanel({ bus, useEvent }: PanelProps) {
   const [count, setCount] = useState(0);
   const [text, setText] = useState("none");
   useEvent(bus, "message", (payload) => {
      setCount((c) => c + 1);
      setText(`${payload.from}: ${payload.text}`);
   });
   return <p>Messages received: {count}. Latest text: {text}</p>;
}

function LoginPanel({ bus, useEvent }: PanelProps) {
   const [user, setUser] = useState("nobody");
   useEvent(bus, "login", (payload) => setUser(payload.user));
   return <p>Logged in as: {user}</p>;
}

function Demo({ bus, useEvent }: PanelProps) {
   const [showMessages, setShowMessages] = useState(true);
   return (
      <div className="grid gap-4">
         <div className="flex flex-wrap gap-2">
            <button type="button" onClick={() => bus.emit("message", { from: "Ada", text: "hello" })}>Emit message</button>
            <button type="button" onClick={() => bus.emit("login", { user: "grace" })}>Emit login</button>
            <button type="button" onClick={() => setShowMessages((s) => !s)}>{showMessages ? "Hide" : "Show"} message panel</button>
         </div>
         {showMessages ? <MessagePanel bus={bus} useEvent={useEvent} /> : null}
         <LoginPanel bus={bus} useEvent={useEvent} />
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   const createEventBus = exported<CreateEventBus>(userModule, "createEventBus");
   const useEvent = exported<UseEvent>(userModule, "useEvent");
   const bus = useMemo(() => createEventBus<Events>(), [createEventBus]);
   return (
      <div>
         <Demo bus={bus} useEvent={useEvent} />
      </div>
   );
}
