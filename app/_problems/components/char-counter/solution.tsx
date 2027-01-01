import { useState } from "react";

export function CharCounter({ limit = 80, onSend }: { limit?: number; onSend: (text: string) => void }) {
   const [text, setText] = useState("");
   const remaining = limit - text.length;

   function send() {
      onSend(text);
      setText("");
   }

   return (
      <div className="grid gap-2">
         <label className="grid gap-1">
            Message
            <textarea value={text} onChange={(event) => setText(event.target.value)} />
         </label>
         <p>
            {remaining} / {limit}
         </p>
         {remaining < 0 && <p>{-remaining} characters over the limit</p>}
         {remaining >= 0 && remaining <= 10 && <p>{remaining} characters left</p>}
         <button type="button" disabled={!text.trim() || remaining < 0} onClick={send}>
            Send
         </button>
      </div>
   );
}
