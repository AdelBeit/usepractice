"use client";

import { useState } from "react";
import type { ComponentType, ReactNode } from "react";
import { exported } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

type Person = { id: number; name: string; age: number; active: boolean };
type PersonColumn = { key: keyof Person; header: string; render?: (value: never, row: Person) => ReactNode };
type TableProps = {
   rows: Person[];
   columns: PersonColumn[];
   getRowKey: (row: Person) => number;
   onRowClick?: (row: Person) => void;
   emptyMessage?: string;
};

const PEOPLE: Person[] = [
   { id: 1, name: "Ada", age: 36, active: true },
   { id: 2, name: "Alan", age: 41, active: false },
   { id: 3, name: "Grace", age: 85, active: true },
];

const COLUMNS: PersonColumn[] = [
   { key: "name", header: "Name" },
   { key: "age", header: "Age", render: (age: number) => <strong>{age}</strong> },
   { key: "active", header: "Active", render: (active: boolean, row: Person) => (active ? `${row.name} is active` : "Away") },
];

function Demo({ Table }: { Table: ComponentType<TableProps> }) {
   const [clicked, setClicked] = useState("nobody");
   return (
      <div className="grid gap-6">
         <Table rows={PEOPLE} columns={COLUMNS} getRowKey={(row) => row.id} onRowClick={(row) => setClicked(row.name)} />
         <p>Clicked: {clicked}</p>
         <Table rows={[]} columns={COLUMNS} getRowKey={(row) => row.id} emptyMessage="Nobody here" />
         <Table rows={[]} columns={COLUMNS.slice(0, 1)} getRowKey={(row) => row.id} />
      </div>
   );
}

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <Demo Table={exported<ComponentType<TableProps>>(userModule, "Table")} />;
}
