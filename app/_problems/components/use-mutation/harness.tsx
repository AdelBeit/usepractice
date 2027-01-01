"use client";

import { useState } from "react";
import { ApiControls } from "@/app/_lib/ApiControls";
import { subscribe } from "@/app/_lib/mock-api";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type SubmitOptions<In, Out> = { onSuccess?: (data: Out, input: In) => void; onError?: (error: Error, input: In) => void };
type Submit<In, Out> = {
   submit: (input: In) => Promise<Out | undefined>;
   status: "idle" | "pending" | "success" | "error";
   data: Out | undefined;
   error: Error | null;
   reset: () => void;
};
type UseMutation = <In, Out>(action: (input: In) => Promise<Out>, options?: SubmitOptions<In, Out>) => Submit<In, Out>;

function Demo({ useMutation }: { useMutation: UseMutation }) {
   const [email, setEmail] = useState("me@example.com");
   const { submit, status, data, error, reset } = useMutation(subscribe, {
      onSuccess: () => console.log("onSuccess"),
      onError: (e) => console.log("onError", e.message),
   });
   return (
      <div className="grid gap-3">
         <label>
            Email <input value={email} onChange={(e) => setEmail(e.target.value)} />
         </label>
         <div className="flex gap-2">
            <button type="button" onClick={() => submit(email)}>Subscribe</button>
            <button type="button" onClick={reset}>Reset</button>
         </div>
         <p>Status: {status}</p>
         {data && <p>Data: {JSON.stringify(data)}</p>}
         {error && <p role="alert">{error.message}</p>}
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return (
      <div>
         <>
            <ApiControls />
            <Demo useMutation={exported<UseMutation>(userModule, "useMutation")} />
         </>
      </div>
   );
}
