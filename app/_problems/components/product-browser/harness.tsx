"use client";

import type { ComponentType } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type Product = {
   id: string;
   name: string;
   category: string;
   brand: string;
   rating: number;
   addedAt: string;
   variants: { color: string; price: number }[];
};

const PRODUCTS: Product[] = [
   { id: "p1", name: "Trail Jacket", category: "Outerwear", brand: "Northfield", rating: 4.6, addedAt: "2024-05-02", variants: [{ color: "green", price: 120 }, { color: "black", price: 135 }] },
   { id: "p2", name: "Rain Shell", category: "Outerwear", brand: "Northfield", rating: 4.1, addedAt: "2024-03-18", variants: [{ color: "blue", price: 90 }] },
   { id: "p3", name: "City Parka", category: "Outerwear", brand: "Alder", rating: 3.8, addedAt: "2024-04-10", variants: [{ color: "black", price: 160 }, { color: "grey", price: 150 }] },
   { id: "p4", name: "Everyday Tee", category: "Tops", brand: "Alder", rating: 4.3, addedAt: "2024-06-01", variants: [{ color: "white", price: 20 }, { color: "black", price: 22 }, { color: "green", price: 25 }] },
   { id: "p5", name: "Wool Sweater", category: "Tops", brand: "Northfield", rating: 4.8, addedAt: "2023-11-20", variants: [{ color: "grey", price: 85 }, { color: "blue", price: 90 }] },
   { id: "p6", name: "Linen Shirt", category: "Tops", brand: "Fable", rating: 3.4, addedAt: "2024-02-14", variants: [{ color: "white", price: 45 }] },
   { id: "p7", name: "Canvas Cap", category: "Accessories", brand: "Fable", rating: 4.0, addedAt: "2024-01-09", variants: [{ color: "black", price: 18 }, { color: "blue", price: 18 }] },
   { id: "p8", name: "Trail Socks", category: "Accessories", brand: "Northfield", rating: 4.4, addedAt: "2024-05-25", variants: [{ color: "green", price: 12 }, { color: "grey", price: 12 }] },
   { id: "p9", name: "Day Pack", category: "Accessories", brand: "Alder", rating: 4.7, addedAt: "2024-04-28", variants: [{ color: "black", price: 70 }, { color: "green", price: 75 }] },
];

function Demo({ ProductBrowser }: { ProductBrowser: ComponentType<{ products: Product[] }> }) {
   return (
      <div>
         <ProductBrowser products={PRODUCTS} />
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo ProductBrowser={exported<ComponentType<{ products: Product[] }>>(userModule, "ProductBrowser")} />;
}
