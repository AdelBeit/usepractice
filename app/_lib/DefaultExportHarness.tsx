"use client";

import { createElement } from "react";
import type { ComponentType } from "react";
import type { UserModule } from "./user-module";

// For a problem with no harness of its own: the result is whatever the entry file exports as default.
export default function DefaultExportHarness({ userModule }: { userModule: UserModule }) {
  if (typeof userModule.default !== "function") throw new Error("The entry file must export a component as its default export.");
  return createElement(userModule.default as ComponentType);
}
