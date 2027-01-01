import { useState } from "react";
import type { FormEvent } from "react";
import { submitForm } from "../_lib/mock-api";

type Field = "username" | "email" | "password" | "confirm";
type Values = Record<Field, string>;
type Errors = Partial<Record<Field, string>>;

const FIELDS: { name: Field; label: string; type: "text" | "email" | "password" }[] = [
   { name: "username", label: "Username", type: "text" },
   { name: "email", label: "Email", type: "email" },
   { name: "password", label: "Password", type: "password" },
   { name: "confirm", label: "Confirm password", type: "password" },
];

const PASSWORD_RULES = [
   { label: "8+ characters", test: (password: string) => password.length >= 8 },
   { label: "A letter", test: (password: string) => /[a-z]/i.test(password) },
   { label: "A digit", test: (password: string) => /\d/.test(password) },
];

function validate(values: Values): Errors {
   const errors: Errors = {};
   if (!/^\w{3,16}$/.test(values.username)) {
      errors.username = "Use 3 to 16 letters, digits or underscores";
   }
   if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
      errors.email = "Enter a valid email";
   }
   if (!PASSWORD_RULES.every((rule) => rule.test(values.password))) {
      errors.password = "Use 8 or more characters with a letter and a digit";
   }
   if (values.confirm !== values.password) {
      errors.confirm = "Passwords do not match";
   }
   return errors;
}

export function SignUpForm() {
   const [values, setValues] = useState<Values>({ username: "", email: "", password: "", confirm: "" });
   const [touched, setTouched] = useState<Record<Field, boolean>>({
      username: false,
      email: false,
      password: false,
      confirm: false,
   });
   const [attempted, setAttempted] = useState(false);
   const [showPassword, setShowPassword] = useState(false);
   const [status, setStatus] = useState<"idle" | "submitting" | "done">("idle");
   const [failure, setFailure] = useState("");

   const errors = validate(values);

   const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      setAttempted(true);

      const firstInvalid = FIELDS.find((field) => errors[field.name]);
      if (firstInvalid) {
         const input = event.currentTarget.elements.namedItem(firstInvalid.name);
         if (input instanceof HTMLInputElement) input.focus();
         return;
      }

      setStatus("submitting");
      setFailure("");
      try {
         await submitForm("/signup", values);
         setStatus("done");
      } catch (error) {
         setFailure(error instanceof Error ? error.message : "Something went wrong");
         setStatus("idle");
      }
   };

   return (
      <form noValidate onSubmit={handleSubmit}>
         <fieldset disabled={status !== "idle"}>
            {FIELDS.map((field) => {
               const error = (touched[field.name] || attempted) && errors[field.name];
               return (
                  <div key={field.name}>
                     <label>
                        {field.label}
                        <input
                           name={field.name}
                           type={field.type === "password" && showPassword ? "text" : field.type}
                           value={values[field.name]}
                           aria-invalid={Boolean(error)}
                           aria-describedby={error ? `${field.name}-error` : undefined}
                           onChange={(event) => setValues({ ...values, [field.name]: event.target.value })}
                           onBlur={() => setTouched({ ...touched, [field.name]: true })}
                        />
                     </label>
                     {error && <p id={`${field.name}-error`}>{error}</p>}
                  </div>
               );
            })}
            <label>
               <input type="checkbox" checked={showPassword} onChange={(event) => setShowPassword(event.target.checked)} />
               Show password
            </label>
            <ul>
               {PASSWORD_RULES.map((rule) => (
                  <li key={rule.label}>
                     {rule.test(values.password) ? "✓" : "✗"} {rule.label}
                  </li>
               ))}
            </ul>
            <button type="submit">Sign up</button>
         </fieldset>
         {failure && <p role="alert">{failure}</p>}
         {status === "done" && <p role="status">Account created for {values.username}</p>}
      </form>
   );
}
