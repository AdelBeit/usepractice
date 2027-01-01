import { useActionState } from "react";
import { subscribe } from "../_lib/mock-api";

type State = { email: string; error: string; subscribed: boolean };

async function subscribeAction(_previous: State, formData: FormData): Promise<State> {
   const email = String(formData.get("email") ?? "").trim();

   if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return { email, error: "Enter a valid email", subscribed: false };
   }

   try {
      await subscribe(email);
      return { email: "", error: "", subscribed: true };
   } catch (error) {
      return { email, error: error instanceof Error ? error.message : "Something went wrong", subscribed: false };
   }
}

export function SubscribeForm() {
   const [state, action, isPending] = useActionState(subscribeAction, { email: "", error: "", subscribed: false });

   return (
      <form action={action} noValidate>
         <label>
            Email
            <input name="email" type="email" defaultValue={state.email} />
         </label>
         <button type="submit" disabled={isPending}>
            {isPending ? "Subscribing..." : "Subscribe"}
         </button>
         {state.error && <p role="alert">{state.error}</p>}
         {state.subscribed && <p>Thanks, you are subscribed.</p>}
      </form>
   );
}
