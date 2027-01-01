"use client";

import { useState } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type UseCopyToClipboard = (resetMs?: number) => {
   copied: boolean;
   error: Error | null;
   copy: (text: string) => Promise<void>;
};

function CopyButton({ useCopyToClipboard }: { useCopyToClipboard: UseCopyToClipboard }) {
   const { copied, error, copy } = useCopyToClipboard();
   return (
      <div className="grid gap-2">
         <code>npm install react</code>
         <button type="button" onClick={() => copy("npm install react")}>{copied ? "Copied!" : "Copy"}</button>
         {error ? <p role="alert">Could not copy: {error.message}</p> : null}
      </div>
   );
}

function Demo({ useCopyToClipboard }: { useCopyToClipboard: UseCopyToClipboard }) {
   const [shown, setShown] = useState(true);
   return (
      <div className="grid gap-4">
         {shown ? <CopyButton useCopyToClipboard={useCopyToClipboard} /> : <p>The button is gone.</p>}
         <button type="button" onClick={() => setShown((s) => !s)}>{shown ? "Hide" : "Show"}</button>
         <button
            type="button"
            onClick={() => {
               Object.defineProperty(navigator, "clipboard", { value: undefined, configurable: true });
            }}
         >
            Break the clipboard
         </button>
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return (
      <div>
         <Demo useCopyToClipboard={exported<UseCopyToClipboard>(userModule, "useCopyToClipboard")} />
      </div>
   );
}
