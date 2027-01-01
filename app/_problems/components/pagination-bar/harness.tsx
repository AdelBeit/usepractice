"use client";

import type { ComponentType } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type PaginationBarProps = {
   totalPages: number;
   initialPage?: number;
   onChange?: (page: number) => void;
};

function Demo({ PaginationBar }: { PaginationBar: ComponentType<PaginationBarProps> }) {
   return (
      <div>
         <div className="grid gap-8">
            <PaginationBar totalPages={10} onChange={(page) => console.log("page", page)} />
            <PaginationBar totalPages={3} />
            <PaginationBar totalPages={1} />
         </div>
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo PaginationBar={exported<ComponentType<PaginationBarProps>>(userModule, "PaginationBar")} />;
}
