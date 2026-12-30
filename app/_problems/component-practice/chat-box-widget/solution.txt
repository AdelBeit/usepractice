import { useState } from "react";
import type { FormEvent } from "react";

type Message = { text: string; sentAt: Date };

export function ChatBox() {
   const [messages, setMessages] = useState<Message[]>([]);
   const [draft, setDraft] = useState("");

   function onSubmit(event: FormEvent) {
      event.preventDefault();
      if (!draft.trim()) return;
      setMessages((prev) => [...prev, { text: draft, sentAt: new Date() }]);
      setDraft("");
   }

   return (
      <div className="grid gap-4">
         {messages.length === 0 ? (
            <p>No messages yet.</p>
         ) : (
            <ul>
               {messages.map((message, index) => (
                  <li key={index}>
                     {message.text}{" "}
                     <time dateTime={message.sentAt.toISOString()}>{message.sentAt.toLocaleTimeString()}</time>
                  </li>
               ))}
            </ul>
         )}
         <form onSubmit={onSubmit} className="flex gap-2">
            <input aria-label="Message" value={draft} onChange={(event) => setDraft(event.target.value)} />
            <button type="submit">Send</button>
         </form>
      </div>
   );
}
