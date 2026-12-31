import { items } from "./data";
import { ItemCard } from "./ItemCard";

export default function Page() {
   return (
      <div className="mx-auto flex w-full max-w-md flex-col gap-3">
         {items.map((item) => (
            <ItemCard key={item.id} item={item} />
         ))}
      </div>
   );
}
