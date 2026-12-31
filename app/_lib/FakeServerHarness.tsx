"use client";

import DefaultExportHarness from "./DefaultExportHarness";
import { useFakeServer } from "./useFakeServer";
import type { UserModule } from "./user-module";

// For a problem that calls an API: waits for the fake server, then shows the entry file's default export.
export default function FakeServerHarness({ userModule }: { userModule: UserModule }) {
  const ready = useFakeServer();
  return ready ? <DefaultExportHarness userModule={userModule} /> : null;
}
