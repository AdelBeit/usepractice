"use client";

import { renderExport } from "@/app/_lib/user-module";
import type { UserModule } from "@/app/_lib/user-module";

export default function Harness({ userModule }: { userModule: UserModule }) {
   return <div>{renderExport(userModule, "DoubleNumber", {})}</div>;
}
