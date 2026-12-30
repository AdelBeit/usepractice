import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";

export type Errors<T> = Partial<Record<keyof T, string>>;

export function useForm<T extends Record<string, string>>(config: {
   initialValues: T;
   validate: (values: T) => Errors<T>;
   onSubmit: (values: T) => void | Promise<void>;
}) {
   const { initialValues, validate, onSubmit } = config;
   const [values, setValues] = useState(initialValues);
   const [touched, setTouched] = useState<Partial<Record<keyof T, boolean>>>({});
   const [submitted, setSubmitted] = useState(false);
   const [isSubmitting, setIsSubmitting] = useState(false);

   const allErrors = validate(values);
   const isValid = Object.values(allErrors).every((message) => !message);

   const errors: Errors<T> = {};
   for (const name in values) {
      if (allErrors[name] && (submitted || touched[name])) errors[name] = allErrors[name];
   }

   const register = (name: keyof T) => ({
      name: String(name),
      value: values[name],
      onChange: (e: ChangeEvent<HTMLInputElement>) => setValues((current) => ({ ...current, [name]: e.target.value })),
      onBlur: () => setTouched((current) => ({ ...current, [name]: true })),
   });

   const handleSubmit = async (e: FormEvent) => {
      e.preventDefault();
      setSubmitted(true);
      if (!isValid) return;
      setIsSubmitting(true);
      try {
         await onSubmit(values);
      } finally {
         setIsSubmitting(false);
      }
   };

   const reset = () => {
      setValues(initialValues);
      setTouched({});
      setSubmitted(false);
   };

   return { values, errors, isSubmitting, isValid, register, handleSubmit, reset };
}
