import { useState } from "react";
import { CodeInput } from "./CodeInput";

const CODE_LENGTH = 4;
const CODE = Array.from({ length: CODE_LENGTH }, () => Math.floor(Math.random() * 10)).join("");

export default function Page() {
   const [status, setStatus] = useState("");

   function onComplete(code: string) {
      setStatus(code === CODE ? "Valid" : "Invalid");
   }

   function onChange(code: string) {
      if (code.length < CODE_LENGTH) setStatus("");
   }

   return (
      <div className="mx-auto flex w-full max-w-md flex-col gap-4">
         <p>
            Type this code: <strong>{CODE}</strong>
         </p>
         <CodeInput length={CODE_LENGTH} onComplete={onComplete} onChange={onChange} />
         <p role="status">{status}</p>
      </div>
   );
}
