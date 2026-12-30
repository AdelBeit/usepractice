import { useEffect, useState } from "react";

const STORAGE_KEY = "draftEmail";

type Sent = { date: string; content: string };

export function DraftEmail() {
   const [text, setText] = useState(() => localStorage.getItem(STORAGE_KEY) ?? "");
   const [history, setHistory] = useState<Sent[]>([]);

   useEffect(() => {
      if (text) localStorage.setItem(STORAGE_KEY, text);
      else localStorage.removeItem(STORAGE_KEY);
   }, [text]);

   function send() {
      setHistory((prev) => [...prev, { date: new Date().toLocaleDateString(), content: text }]);
      setText("");
   }

   return (
      <div className="grid gap-4">
         <textarea aria-label="Email" rows={6} value={text} onChange={(event) => setText(event.target.value)} />
         <div className="flex gap-2">
            <button type="button" onClick={() => setText("")}>
               Cancel
            </button>
            <button type="button" onClick={send}>
               Send
            </button>
         </div>
         <ul className="grid gap-2">
            {history.map((entry, index) => (
               <li key={index}>
                  <p>{entry.date}</p>
                  <p>{entry.content}</p>
               </li>
            ))}
         </ul>
      </div>
   );
}
