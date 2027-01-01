"use client";

import type { ComponentType, ReactNode } from "react";
import { ErrorBoundary } from "@/app/_lib/QueryDemo";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type CartLine = { productId: string; qty: number };
type Cart = {
   lines: CartLine[];
   count: number;
   add: (productId: string) => void;
   setQty: (productId: string, qty: number) => void;
   remove: (productId: string) => void;
   clear: () => void;
};
type CartProviderComponent = ComponentType<{ children: ReactNode }>;
type UseCart = () => Cart;

const PRODUCTS = [
   { id: "p1", name: "Notebook" },
   { id: "p2", name: "Pen" },
   { id: "p3", name: "Stapler" },
];

function ProductList({ useCart }: { useCart: UseCart }) {
   const { add } = useCart();
   return (
      <ul className="grid gap-2">
         {PRODUCTS.map((p) => (
            <li key={p.id} className="flex items-center gap-3">
               {p.name}
               <button type="button" onClick={() => add(p.id)}>Add {p.name}</button>
            </li>
         ))}
      </ul>
   );
}

function CartBadge({ useCart }: { useCart: UseCart }) {
   const { count } = useCart();
   return <p>Cart ({count})</p>;
}

function CartSummary({ useCart }: { useCart: UseCart }) {
   const { lines, setQty, remove, clear } = useCart();
   if (lines.length === 0) return <p>Nothing in the cart.</p>;
   return (
      <div>
         <ul>
            {lines.map((line) => (
               <li key={line.productId} className="flex items-center gap-2">
                  {PRODUCTS.find((p) => p.id === line.productId)?.name} x {line.qty}
                  <button type="button" onClick={() => setQty(line.productId, line.qty - 1)}>-</button>
                  <button type="button" onClick={() => setQty(line.productId, line.qty + 1)}>+</button>
                  <button type="button" onClick={() => remove(line.productId)}>Remove</button>
               </li>
            ))}
         </ul>
         <button type="button" onClick={clear}>Clear cart</button>
      </div>
   );
}

function OutsideProvider({ useCart }: { useCart: UseCart }) {
   useCart();
   return <p>You should not see this.</p>;
}

function Demo({ CartProvider, useCart }: { CartProvider: CartProviderComponent; useCart: UseCart }) {
   return (
      <div>
         <>
            <CartProvider>
               <div className="grid gap-4">
                  <CartBadge useCart={useCart} />
                  <ProductList useCart={useCart} />
                  <CartSummary useCart={useCart} />
               </div>
            </CartProvider>
            <h2 className="mt-8">No provider</h2>
            <ErrorBoundary fallback={(error) => <p role="alert">{error.message}</p>}>
               <OutsideProvider useCart={useCart} />
            </ErrorBoundary>
         </>
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return (
      <Demo
         CartProvider={exported<CartProviderComponent>(userModule, "CartProvider")}
         useCart={exported<UseCart>(userModule, "useCart")}
      />
   );
}
