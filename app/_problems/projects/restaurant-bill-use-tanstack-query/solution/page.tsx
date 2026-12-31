import { ItemList } from "./ItemList";
import { Providers } from "./providers";

export default function Page() {
   return (
      <Providers>
         <div className="mx-auto flex w-full max-w-md flex-col gap-3">
            <button
               type="button"
               className="rounded border px-2 py-1"
               onClick={() => fetch("/api/dev/pay-random", { method: "POST" })}
            >
               Simulate payment elsewhere
            </button>
            <ItemList />
         </div>
      </Providers>
   );
}
