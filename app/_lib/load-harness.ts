import fs from "node:fs";
import path from "node:path";
import type { ComponentType } from "react";
import DefaultExportHarness from "./DefaultExportHarness";
import { PROBLEM_SETS } from "./problem-set";
import type { SetId } from "./problem-set";
import type { UserModule } from "./user-module";

export async function loadHarness(set: SetId, slug: string): Promise<ComponentType<{ userModule: UserModule }>> {
  if (!fs.existsSync(path.join(process.cwd(), PROBLEM_SETS[set].dir, slug, "harness.tsx"))) return DefaultExportHarness;
  return (await import(`@/app/_problems/${set}/${slug}/harness`)).default;
}
