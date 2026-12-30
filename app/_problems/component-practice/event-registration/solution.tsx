import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import type { FormEvent } from "react";
import { submitForm } from "../_lib/mock-api";

type Ticket = "Standard" | "VIP";
type Values = { name: string; email: string; ticket: Ticket; quantity: number; meals: string[]; agreed: boolean };
type Errors = Partial<Record<"name" | "email" | "quantity" | "agreed", string>>;

const PRICES: Record<Ticket, number> = { Standard: 20, VIP: 50 };
const MEALS = ["Vegetarian", "Vegan", "Gluten free"];
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate(values: Values) {
   const errors: Errors = {};
   if (!values.name.trim()) errors.name = "Enter your full name";
   if (!EMAIL_PATTERN.test(values.email.trim())) errors.email = "Enter a valid email";
   if (!Number.isInteger(values.quantity) || values.quantity < 1 || values.quantity > 5) {
      errors.quantity = "Quantity must be between 1 and 5";
   }
   if (!values.agreed) errors.agreed = "You must agree to the code of conduct";
   return errors;
}

function formatTotal({ ticket, quantity }: Values) {
   const discounted = ticket === "VIP" && quantity > 3;
   const total = PRICES[ticket] * quantity * (discounted ? 0.9 : 1);
   return `Total: $${total}${discounted ? " (10% off)" : ""}`;
}

export function EventRegistration() {
   const [values, setValues] = useState<Values>({
      name: "",
      email: "",
      ticket: "Standard",
      quantity: 1,
      meals: [],
      agreed: false,
   });
   const [attempted, setAttempted] = useState(false);
   const mutation = useMutation({ mutationFn: (submitted: Values) => submitForm("/register", submitted) });

   const errors = attempted ? validate(values) : {};

   function update<K extends keyof Values>(key: K, value: Values[K]) {
      setValues((prev) => ({ ...prev, [key]: value }));
   }

   function toggleMeal(meal: string, checked: boolean) {
      update("meals", checked ? [...values.meals, meal] : values.meals.filter((item) => item !== meal));
   }

   function handleSubmit(event: FormEvent) {
      event.preventDefault();
      setAttempted(true);
      if (Object.keys(validate(values)).length > 0) return;
      mutation.mutate(values);
   }

   if (mutation.isSuccess) {
      const summary = mutation.variables;
      return (
         <div className="grid gap-2">
            <h2>Registration complete</h2>
            <p>Name: {summary.name}</p>
            <p>Email: {summary.email}</p>
            <p>Ticket: {summary.ticket}</p>
            <p>Quantity: {summary.quantity}</p>
            <p>Meals: {summary.meals.length > 0 ? summary.meals.join(", ") : "None"}</p>
            <p>{formatTotal(summary)}</p>
         </div>
      );
   }

   return (
      <form noValidate onSubmit={handleSubmit}>
         <fieldset disabled={mutation.isPending} className="grid gap-4">
            <label className="grid gap-1">
               Full name
               <input value={values.name} aria-invalid={Boolean(errors.name)} onChange={(event) => update("name", event.target.value)} />
               {errors.name && <span role="alert">{errors.name}</span>}
            </label>
            <label className="grid gap-1">
               Email
               <input
                  type="email"
                  value={values.email}
                  aria-invalid={Boolean(errors.email)}
                  onChange={(event) => update("email", event.target.value)}
               />
               {errors.email && <span role="alert">{errors.email}</span>}
            </label>
            <label className="grid gap-1">
               Ticket
               <select value={values.ticket} onChange={(event) => update("ticket", event.target.value === "VIP" ? "VIP" : "Standard")}>
                  <option value="Standard">Standard $20</option>
                  <option value="VIP">VIP $50</option>
               </select>
            </label>
            <label className="grid gap-1">
               Quantity
               <input
                  type="number"
                  min={1}
                  max={5}
                  value={values.quantity}
                  aria-invalid={Boolean(errors.quantity)}
                  onChange={(event) => update("quantity", Number(event.target.value))}
               />
               {errors.quantity && <span role="alert">{errors.quantity}</span>}
            </label>
            <fieldset className="grid gap-1">
               <legend>Meals</legend>
               {MEALS.map((meal) => (
                  <label key={meal} className="flex items-center gap-2">
                     <input type="checkbox" checked={values.meals.includes(meal)} onChange={(event) => toggleMeal(meal, event.target.checked)} />
                     {meal}
                  </label>
               ))}
            </fieldset>
            <label className="flex items-center gap-2">
               <input
                  type="checkbox"
                  checked={values.agreed}
                  aria-invalid={Boolean(errors.agreed)}
                  onChange={(event) => update("agreed", event.target.checked)}
               />
               I agree to the code of conduct
            </label>
            {errors.agreed && <p role="alert">{errors.agreed}</p>}
            <p>{formatTotal(values)}</p>
            {mutation.isError && <p role="alert">Registration failed</p>}
            <button type="submit">{mutation.isPending ? "Registering..." : "Register"}</button>
         </fieldset>
      </form>
   );
}
