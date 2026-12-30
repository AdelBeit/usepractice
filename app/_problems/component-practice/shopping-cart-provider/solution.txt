import { createContext, useContext, useMemo, useState } from "react";
import type { ReactNode } from "react";

export type CartLine = { productId: string; qty: number };
export type Cart = {
   lines: CartLine[];
   count: number;
   add: (productId: string) => void;
   setQty: (productId: string, qty: number) => void;
   remove: (productId: string) => void;
   clear: () => void;
};

const CartContext = createContext<Cart | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
   const [lines, setLines] = useState<CartLine[]>([]);

   const cart = useMemo<Cart>(
      () => ({
         lines,
         count: lines.reduce((sum, line) => sum + line.qty, 0),
         add: (productId) =>
            setLines((current) =>
               current.some((line) => line.productId === productId)
                  ? current.map((line) => (line.productId === productId ? { ...line, qty: line.qty + 1 } : line))
                  : [...current, { productId, qty: 1 }],
            ),
         setQty: (productId, qty) =>
            setLines((current) =>
               qty <= 0
                  ? current.filter((line) => line.productId !== productId)
                  : current.map((line) => (line.productId === productId ? { ...line, qty } : line)),
            ),
         remove: (productId) => setLines((current) => current.filter((line) => line.productId !== productId)),
         clear: () => setLines([]),
      }),
      [lines],
   );

   return <CartContext.Provider value={cart}>{children}</CartContext.Provider>;
}

export function useCart(): Cart {
   const cart = useContext(CartContext);
   if (!cart) throw new Error("useCart must be used inside a CartProvider");
   return cart;
}
