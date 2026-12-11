"use client";

import type { ComponentType } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type Product = { id: string; price: number; name: string; photo: string };

const PRODUCTS = [
   { id: "p1", name: "Mug", price: 8, photo: "https://picsum.photos/seed/mug/80" },
   { id: "p2", name: "Notebook", price: 5, photo: "https://picsum.photos/seed/notebook/80" },
   { id: "p3", name: "Lamp", price: 24, photo: "https://picsum.photos/seed/lamp/80" },
];

function Demo({ ShoppingCart }: { ShoppingCart: ComponentType<{ products: Product[] }> }) {
   return (
      <div>
         <ShoppingCart products={PRODUCTS} />
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo ShoppingCart={exported<ComponentType<{ products: Product[] }>>(userModule, "ShoppingCart")} />;
}
