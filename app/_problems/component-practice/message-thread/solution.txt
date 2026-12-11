import { useOptimistic, useState } from "react";
import { sendMessage } from "../_lib/mock-api";

type Item = { id: string; text: string; sending?: boolean };

export function MessageThread() {
   const [messages, setMessages] = useState<Item[]>([]);
   const [failed, setFailed] = useState(false);
   const [optimisticMessages, addOptimistic] = useOptimistic(messages, (current, pending: Item) => [...current, pending]);

   async function send(formData: FormData) {
      const text = String(formData.get("message")).trim();
      if (!text) return;
      setFailed(false);
      addOptimistic({ id: crypto.randomUUID(), text, sending: true });
      try {
         const message = await sendMessage(text);
         setMessages((current) => [...current, message]);
      } catch {
         setFailed(true);
      }
   }

   return (
      <div className="grid gap-2">
         <ul>
            {optimisticMessages.map((message) => (
               <li key={message.id}>
                  {message.text}
                  {message.sending && <span className="opacity-60"> (sending...)</span>}
               </li>
            ))}
         </ul>
         {failed && <p role="alert">Message failed to send</p>}
         <form action={send} className="flex gap-2">
            <label>
               Message <input name="message" />
            </label>
            <button type="submit">Send</button>
         </form>
      </div>
   );
}
