import { useState } from "react";
import type { FormEvent } from "react";
import type { Algorithm } from "./algorithms";

type EncodeResult = { input: string; output: string };

export function CodecForms({ algorithm }: { algorithm: Algorithm }) {
   // Encode form
   const [encodeInput, setEncodeInput] = useState("");
   const [encodeResult, setEncodeResult] = useState<EncodeResult | null>(null);
   const [encodeError, setEncodeError] = useState<string | null>(null);
   // Decode form
   const [decodeInput, setDecodeInput] = useState("");
   const [decoded, setDecoded] = useState("");
   const [decodeError, setDecodeError] = useState<string | null>(null);

   function handleEncode(e: FormEvent) {
      e.preventDefault();
      const error = algorithm.encodeError(encodeInput);
      setEncodeError(error);
      setEncodeResult(error ? null : { input: encodeInput, output: algorithm.encode(encodeInput) });
   }

   function handleDecode(e: FormEvent) {
      e.preventDefault();
      const error = algorithm.decodeError(decodeInput);
      setDecodeError(error);
      setDecoded(error ? "" : algorithm.decode(decodeInput));
   }

   function sendToDecoder() {
      if (!encodeResult) return;
      setDecodeInput(encodeResult.output);
      setDecoded("");
      setDecodeError(null);
   }

   // Derived, not stored: it is a function of the last successful encode.
   const roundTripOk =
      encodeResult !== null && encodeResult.input !== "" && algorithm.decode(encodeResult.output) === encodeResult.input;

   return (
      <div className="flex flex-col gap-8">
         <form aria-label="Encode" onSubmit={handleEncode} className="flex flex-col gap-3">
            <label className="flex flex-col text-sm">
               Text to encode
               <input
                  value={encodeInput}
                  onChange={(e) => setEncodeInput(e.target.value)}
                  className="rounded border px-2 py-1"
               />
            </label>
            <button type="submit">Encode</button>
            <label className="flex flex-col text-sm">
               Encoded result
               <input readOnly value={encodeResult?.output ?? ""} className="rounded border bg-current/5 px-2 py-1" />
            </label>
            {roundTripOk && <p className="text-sm">Round trip OK</p>}
            {encodeResult && (
               <button type="button" onClick={sendToDecoder}>
                  Send to decoder
               </button>
            )}
            {encodeError && (
               <p role="alert" className="text-sm">
                  {encodeError}
               </p>
            )}
         </form>

         <form aria-label="Decode" onSubmit={handleDecode} className="flex flex-col gap-3">
            <label className="flex flex-col text-sm">
               Text to decode
               <input
                  value={decodeInput}
                  onChange={(e) => setDecodeInput(e.target.value)}
                  className="rounded border px-2 py-1"
               />
            </label>
            <button type="submit">Decode</button>
            <label className="flex flex-col text-sm">
               Decoded result
               <input readOnly value={decoded} className="rounded border bg-current/5 px-2 py-1" />
            </label>
            {decodeError && (
               <p role="alert" className="text-sm">
                  {decodeError}
               </p>
            )}
         </form>
      </div>
   );
}
