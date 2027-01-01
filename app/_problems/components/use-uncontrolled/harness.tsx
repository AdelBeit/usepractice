"use client";

import { useState } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type UseUncontrolled = <T>(options: { value?: T; defaultValue: T; onChange?: (next: T) => void }) => [T, (next: T) => void];

function Switch({ value, defaultValue = false, onChange, useUncontrolled }: { value?: boolean; defaultValue?: boolean; onChange?: (next: boolean) => void; useUncontrolled: UseUncontrolled }) {
   const [on, setOn] = useUncontrolled({ value, defaultValue, onChange });
   return (
      <button type="button" role="switch" aria-checked={on} onClick={() => setOn(!on)}>
         {on ? "On" : "Off"}
      </button>
   );
}

function Demo({ useUncontrolled }: { useUncontrolled: UseUncontrolled }) {
   const [log, setLog] = useState<string[]>([]);
   const [controlled, setControlled] = useState(false);
   const [locked, setLocked] = useState(false);
   return (
      <div className="grid gap-4">
         <div>
            <p>Uncontrolled</p>
            <Switch useUncontrolled={useUncontrolled} defaultValue onChange={(v) => setLog((l) => [...l, `uncontrolled -> ${v}`])} />
         </div>
         <div>
            <p>Controlled</p>
            <Switch
               useUncontrolled={useUncontrolled}
               value={controlled}
               onChange={(v) => {
                  setLog((l) => [...l, `controlled -> ${v}`]);
                  if (!locked) setControlled(v);
               }}
            />
            <label className="ml-3"><input type="checkbox" checked={locked} onChange={(e) => setLocked(e.target.checked)} /> Lock</label>
         </div>
         <ul>{log.map((line, i) => <li key={i}>{line}</li>)}</ul>
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return (
      <div>
         <Demo useUncontrolled={exported<UseUncontrolled>(userModule, "useUncontrolled")} />
      </div>
   );
}
