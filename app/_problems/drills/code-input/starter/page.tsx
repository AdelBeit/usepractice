import { useState } from "react";
import { CodeInput } from "./CodeInput";

const CODE_LENGTH = 4;
const CODE = Array.from({ length: CODE_LENGTH }, () => Math.floor(Math.random() * 10)).join("");

export default function Page() {
   const [typed, setTyped] = useState("");
   const [result, setResult] = useState<"valid" | "invalid" | null>(null);

   function onComplete(code: string) {
      // Empty on purpose: you fill this in during stage 3.
   }

   return (
      <div className="mx-auto flex w-full max-w-md flex-col gap-4">
         <p>
            Type this code: <strong>{CODE}</strong>
         </p>
         <CodeInput length={CODE_LENGTH} onComplete={onComplete} />
         <button
            type="button"
            disabled={typed.length !== CODE_LENGTH}
            onClick={() => setResult(typed === CODE ? "valid" : "invalid")}
            className="w-fit rounded border px-4 py-1 disabled:opacity-40"
         >
            Submit
         </button>
         {result === "invalid" ? <p role="alert">Invalid</p> : null}
         {result === "valid" ? <p>Code is valid</p> : null}
      </div>
   );
}
