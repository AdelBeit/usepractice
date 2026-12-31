"use client";

import DefaultExportHarness from "./DefaultExportHarness";
import type { UserModule } from "./user-module";

// For a problem that calls an API: LiveResult looks for this harness, and starts the fake server before running the code.
export default function FakeServerHarness({ userModule }: { userModule: UserModule }) {
  return <DefaultExportHarness userModule={userModule} />;
}
