import { useActionState } from "react";

export function GreetingForm() {
   const [greeting, formAction] = useActionState(
      (_previous: string | null, formData: FormData) => `Hello, ${formData.get("name")}!`,
      null,
   );

   return (
      <form action={formAction} className="grid gap-2">
         <input name="name" aria-label="Name" />
         <button type="submit">Greet</button>
         {greeting && <p>{greeting}</p>}
      </form>
   );
}
