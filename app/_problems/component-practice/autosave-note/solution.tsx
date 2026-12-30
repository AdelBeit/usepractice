import { useCallback, useEffect, useRef, useState } from "react";

type Status = "saved" | "unsaved" | "saving" | "failed";

const MESSAGES: Record<Status, string> = {
   saved: "Saved",
   unsaved: "Unsaved changes",
   saving: "Saving…",
   failed: "Save failed",
};

export function AutosaveNote({ save }: { save: (text: string) => Promise<void> }) {
   const [text, setText] = useState("");
   const [status, setStatus] = useState<Status>("saved");
   const latestRequest = useRef(0);

   const persist = useCallback(
      (value: string) => {
         const request = ++latestRequest.current;
         setStatus("saving");
         save(value).then(
            () => {
               if (request === latestRequest.current) setStatus("saved");
            },
            () => {
               if (request === latestRequest.current) setStatus("failed");
            },
         );
      },
      [save],
   );

   useEffect(() => {
      if (status !== "unsaved") return;
      const timer = setTimeout(() => persist(text), 800);
      return () => clearTimeout(timer);
   }, [status, text, persist]);

   function onChange(value: string) {
      // Invalidates any save still in flight, so its late response is ignored.
      latestRequest.current += 1;
      setText(value);
      setStatus("unsaved");
   }

   return (
      <div className="grid gap-2">
         <label className="grid gap-1">
            Note
            <textarea value={text} onChange={(event) => onChange(event.target.value)} />
         </label>
         <p role="status">{MESSAGES[status]}</p>
         {status === "failed" && (
            <button type="button" onClick={() => persist(text)}>
               Retry
            </button>
         )}
      </div>
   );
}
