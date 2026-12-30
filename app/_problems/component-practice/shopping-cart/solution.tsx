import { useState } from "react";

export type Product = { id: string; price: number; name: string; photo: string };

export function ShoppingCart({ products }: { products: Product[] }) {
   const [quantities, setQuantities] = useState<Record<string, number>>({});

   function changeQty(id: string, change: (qty: number) => number) {
      setQuantities((current) => ({ ...current, [id]: Math.max(change(current[id] ?? 0), 0) }));
   }

   const lines = products
      .map((product) => ({ product, qty: quantities[product.id] ?? 0 }))
      .filter((line) => line.qty > 0);
   const total = lines.reduce((sum, { product, qty }) => sum + product.price * qty, 0);

   return (
      <div className="grid gap-6">
         <section>
            <h2>Products</h2>
            <ul className="grid gap-2">
               {products.map((product) => (
                  <li key={product.id} className="flex items-center gap-3">
                     <img src={product.photo} alt={product.name} className="size-10 object-cover" />
                     {product.name} ${product.price}
                     <button type="button" onClick={() => changeQty(product.id, (current) => current + 1)}>
                        Add to cart
                     </button>
                  </li>
               ))}
            </ul>
         </section>
         <section>
            <h2>Cart</h2>
            <ul className="grid gap-2">
               {lines.map(({ product, qty }) => (
                  <li key={product.id} className="flex items-center gap-3">
                     {product.name} x {qty}
                     <button type="button" onClick={() => changeQty(product.id, (current) => current - 1)}>-</button>
                     <button type="button" onClick={() => changeQty(product.id, (current) => current + 1)}>+</button>
                     <button type="button" onClick={() => changeQty(product.id, () => 0)}>Remove</button>
                  </li>
               ))}
            </ul>
            <p>Total: ${total}</p>
         </section>
      </div>
   );
}
