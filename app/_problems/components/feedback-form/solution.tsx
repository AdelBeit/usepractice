import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { submitForm } from "../_lib/mock-api";

type Values = { name: string; email: string; rating: string; message: string; contactBack: boolean };
type Errors = Partial<Record<"email" | "rating" | "message", string>>;

const INITIAL: Values = { name: "", email: "", rating: "", message: "", contactBack: false };
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(values: Values) {
   const errors: Errors = {};
   if (!EMAIL_PATTERN.test(values.email.trim())) errors.email = "Enter a valid email";
   if (!values.rating) errors.rating = "Choose a rating";
   if (values.message.trim().length < 10) errors.message = "Message must be at least 10 characters";
   return errors;
}

export function FeedbackForm() {
   const [values, setValues] = useState(INITIAL);
   const [submitted, setSubmitted] = useState(false);
   const [status, setStatus] = useState<"idle" | "sending" | "error" | "sent">("idle");
   const emailRef = useRef<HTMLInputElement>(null);
   const ratingRef = useRef<HTMLSelectElement>(null);
   const messageRef = useRef<HTMLTextAreaElement>(null);

   const errors: Errors = submitted ? validate(values) : {};

   function update<K extends keyof Values>(key: K, value: Values[K]) {
      setValues((prev) => ({ ...prev, [key]: value }));
   }

   async function handleSubmit(event: FormEvent) {
      event.preventDefault();
      setSubmitted(true);
      const found = validate(values);
      if (found.email) emailRef.current?.focus();
      else if (found.rating) ratingRef.current?.focus();
      else if (found.message) messageRef.current?.focus();
      if (Object.keys(found).length > 0) return;

      setStatus("sending");
      try {
         await submitForm("/feedback", values);
         setStatus("sent");
      } catch {
         setStatus("error");
      }
   }

   if (status === "sent") {
      return (
         <div className="grid gap-4">
            <p>Thanks for the feedback!</p>
            <button
               type="button"
               onClick={() => {
                  setValues(INITIAL);
                  setSubmitted(false);
                  setStatus("idle");
               }}
            >
               Send another
            </button>
         </div>
      );
   }

   return (
      <form noValidate onSubmit={handleSubmit}>
         <fieldset disabled={status === "sending"} className="grid gap-4">
            <label className="grid gap-1">
               Name
               <input value={values.name} onChange={(event) => update("name", event.target.value)} />
            </label>
            <label className="grid gap-1">
               Email
               <input
                  ref={emailRef}
                  type="email"
                  value={values.email}
                  aria-invalid={Boolean(errors.email)}
                  onChange={(event) => update("email", event.target.value)}
               />
               {errors.email && <span role="alert">{errors.email}</span>}
            </label>
            <label className="grid gap-1">
               Rating
               <select
                  ref={ratingRef}
                  value={values.rating}
                  aria-invalid={Boolean(errors.rating)}
                  onChange={(event) => update("rating", event.target.value)}
               >
                  <option value="">Choose</option>
                  {[1, 2, 3, 4, 5].map((rating) => (
                     <option key={rating} value={rating}>
                        {rating}
                     </option>
                  ))}
               </select>
               {errors.rating && <span role="alert">{errors.rating}</span>}
            </label>
            <label className="grid gap-1">
               Message
               <textarea
                  ref={messageRef}
                  rows={4}
                  value={values.message}
                  aria-invalid={Boolean(errors.message)}
                  onChange={(event) => update("message", event.target.value)}
               />
               {errors.message && <span role="alert">{errors.message}</span>}
            </label>
            <label className="flex items-center gap-2">
               <input type="checkbox" checked={values.contactBack} onChange={(event) => update("contactBack", event.target.checked)} />
               Contact me back
            </label>
            {status === "error" && <p role="alert">Could not send your feedback</p>}
            <button type="submit">{status === "sending" ? "Sending..." : "Send"}</button>
         </fieldset>
      </form>
   );
}
