import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { checkUsername, submitForm } from "../_lib/mock-api";

type Field = "username" | "email" | "password" | "confirm";
type Values = Record<Field, string>;
type Errors = Partial<Record<Field, string>>;

const FIELDS: Field[] = ["username", "email", "password", "confirm"];
const LABELS: Record<Field, string> = {
   username: "Username",
   email: "Email",
   password: "Password",
   confirm: "Confirm password",
};
const TYPES: Record<Field, string> = { username: "text", email: "text", password: "password", confirm: "password" };

function validate(v: Values): Errors {
   const errors: Errors = {};
   if (!v.username) errors.username = "Username is required";
   else if (!/^\w{3,16}$/.test(v.username)) errors.username = "Username must be 3 to 16 letters, numbers or underscores";

   if (!v.email) errors.email = "Email is required";
   else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email)) errors.email = "Enter a valid email";

   if (!v.password) errors.password = "Password is required";
   else if (v.password.length < 8 || !/\d/.test(v.password))
      errors.password = "Password must be at least 8 characters and include a number";

   if (!v.confirm) errors.confirm = "Confirm your password";
   else if (v.confirm !== v.password) errors.confirm = "Passwords do not match";
   return errors;
}

export default function Page() {
   const [values, setValues] = useState<Values>({ username: "", email: "", password: "", confirm: "" });
   const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});
   const [submitted, setSubmitted] = useState(false);
   const [taken, setTaken] = useState<string[]>([]);
   const [checking, setChecking] = useState("");
   const [submitting, setSubmitting] = useState(false);
   const [submitError, setSubmitError] = useState("");
   const [done, setDone] = useState(false);
   const inputs = useRef<Partial<Record<Field, HTMLInputElement | null>>>({});
   // One request per username, so a late reply only ever affects the name it was for.
   const checks = useRef(new Map<string, Promise<boolean>>());

   const errors = validate(values);
   if (taken.includes(values.username)) errors.username = "Username is taken";

   const visible = (field: Field) => (touched[field] || submitted ? errors[field] : undefined);

   async function requestCheck(username: string) {
      setChecking(username);
      try {
         const { available } = await checkUsername(username);
         if (!available) setTaken((names) => [...names, username]);
         return available;
      } catch (error) {
         checks.current.delete(username);
         throw error;
      } finally {
         setChecking((current) => (current === username ? "" : current));
      }
   }

   function isAvailable(username: string) {
      const check = checks.current.get(username) ?? requestCheck(username);
      checks.current.set(username, check);
      return check;
   }

   function handleBlur(field: Field) {
      setTouched((current) => ({ ...current, [field]: true }));
      // A failed check is tried again on submit, which shows the error.
      if (field === "username" && !errors.username) isAvailable(values.username).catch(() => {});
   }

   async function handleSubmit(e: FormEvent) {
      e.preventDefault();
      if (submitting) return;
      setSubmitted(true);
      const firstInvalid = FIELDS.find((field) => errors[field]);
      if (firstInvalid) {
         inputs.current[firstInvalid]?.focus();
         return;
      }
      setSubmitting(true);
      setSubmitError("");
      try {
         if (await isAvailable(values.username)) {
            await submitForm("/signup", values);
            setDone(true);
         } else {
            inputs.current.username?.focus();
         }
      } catch (error) {
         setSubmitError(error instanceof Error ? error.message : "Something went wrong");
      } finally {
         setSubmitting(false);
      }
   }

   if (done) {
      return (
         <div className="mx-auto w-full max-w-md">
            <p>Account created</p>
         </div>
      );
   }

   return (
      <div className="mx-auto w-full max-w-md">
         <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-4">
            {FIELDS.map((field) => {
               const message = visible(field);
               const errorId = `${field}-error`;
               return (
                  <div key={field} className="flex flex-col">
                     <label htmlFor={field} className="text-sm">
                        {LABELS[field]}
                     </label>
                     <input
                        id={field}
                        ref={(el) => {
                           inputs.current[field] = el;
                        }}
                        type={TYPES[field]}
                        value={values[field]}
                        aria-invalid={message ? true : undefined}
                        aria-describedby={message ? errorId : undefined}
                        onChange={(e) => setValues((current) => ({ ...current, [field]: e.target.value }))}
                        onBlur={() => handleBlur(field)}
                        className="rounded border px-2 py-1"
                     />
                     {message && (
                        <p id={errorId} className="text-sm">
                           {message}
                        </p>
                     )}
                     {field === "username" && checking && checking === values.username && (
                        <p className="text-sm opacity-70">Checking username...</p>
                     )}
                  </div>
               );
            })}
            {submitError && (
               <p role="alert" className="text-sm">
                  {submitError}
               </p>
            )}
            <button type="submit" disabled={submitting}>
               {submitting ? "Creating account..." : "Create account"}
            </button>
         </form>
      </div>
   );
}
