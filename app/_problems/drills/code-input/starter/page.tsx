import { useState } from "react";
import { CodeInput } from "./CodeInput";

const CODE_LENGTH = 4;
const CODE = Array.from({ length: CODE_LENGTH }, () => Math.floor(Math.random() * 10)).join("");

export default function Page() {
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
         {result ? <p role="status">{result === "valid" ? "Valid" : "Invalid"}</p> : null}
      </div>
   );
}
