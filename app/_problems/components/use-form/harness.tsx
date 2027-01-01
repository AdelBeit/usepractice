"use client";

import type { ChangeEvent, FormEvent } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type Values = { email: string; password: string };

type Errors<T> = Partial<Record<keyof T, string>>;

type UseFormResult<T> = {
   values: T;
   errors: Errors<T>;
   isSubmitting: boolean;
   isValid: boolean;
   register: (name: keyof T) => {
      name: string;
      value: string;
      onChange: (e: ChangeEvent<HTMLInputElement>) => void;
      onBlur: () => void;
   };
   handleSubmit: (e: FormEvent) => void | Promise<void>;
   reset: () => void;
};

type UseForm = <T extends Record<string, string>>(config: {
   initialValues: T;
   validate: (values: T) => Errors<T>;
   onSubmit: (values: T) => void | Promise<void>;
}) => UseFormResult<T>;

function Demo({ useForm }: { useForm: UseForm }) {
   const form = useForm<Values>({
      initialValues: { email: "", password: "" },
      validate: (v) => {
         const errors: Partial<Record<keyof Values, string>> = {};
         if (!/^\S+@\S+\.\S+$/.test(v.email)) errors.email = "Enter a valid email";
         if (v.password.length < 8) errors.password = "At least 8 characters";
         return errors;
      },
      onSubmit: async (v) => {
         await new Promise((resolve) => setTimeout(resolve, 1000));
         console.log("submitted", v);
      },
   });
   return (
      <form className="grid gap-3" onSubmit={form.handleSubmit} noValidate>
         <label>
            Email <input type="email" {...form.register("email")} />
         </label>
         {form.errors.email && <p role="alert">{form.errors.email}</p>}
         <label>
            Password <input type="password" {...form.register("password")} />
         </label>
         {form.errors.password && <p role="alert">{form.errors.password}</p>}
         <div className="flex gap-2">
            <button type="submit" disabled={form.isSubmitting}>{form.isSubmitting ? "Saving..." : "Save"}</button>
            <button type="button" onClick={form.reset}>Reset</button>
         </div>
         <p>Valid: {String(form.isValid)}</p>
      </form>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return (
      <div>
         <Demo useForm={exported<UseForm>(userModule, "useForm")} />
      </div>
   );
}
