import { DataBoundary } from "./DataBoundary";
import { useGuest, useItems } from "./queries";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export default function GuestReceipt({ guestId }: { guestId: string }) {
   const guest = useGuest(guestId);
   const items = useItems();

   const own = items.data?.filter((item) => item.guestId === guestId) ?? [];

   return (
      <DataBoundary query={guest} name="guest">
         {({ name, owesCents }) => (
            <DataBoundary query={items} name="items" empty={own.length === 0 && `No items for ${name} yet.`}>
               {() => (
                  <section aria-label={`Receipt for ${name}`} className="flex flex-col gap-2">
                     <h2>{name}</h2>
                     <ul className="flex flex-col gap-1 text-sm">
                        {own.map((item) => (
                           <li key={item.id} className="flex justify-between">
                              <span>{item.name}</span>
                              <span className={item.paid ? undefined : "text-(--error)"}>
                                 {usd.format(item.priceCents / 100)} {item.paid ? "Paid" : "Unpaid"}
                              </span>
                           </li>
                        ))}
                     </ul>
                     <p className="font-semibold">Owes {usd.format(owesCents / 100)}</p>
                  </section>
               )}
            </DataBoundary>
         )}
      </DataBoundary>
   );
}
