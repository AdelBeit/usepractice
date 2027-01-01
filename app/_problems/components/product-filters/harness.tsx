"use client";

import { renderExport } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

const PRODUCTS = [
   { id: "1", name: "Mug", tags: ["red", "small"] },
   { id: "2", name: "Bowl", tags: ["red", "large"] },
   { id: "3", name: "Plate", tags: ["blue", "small"] },
   { id: "4", name: "Jug", tags: ["blue", "large"] },
];

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <div>{renderExport(userModule, "ProductFilters", { products: PRODUCTS })}</div>;
}
