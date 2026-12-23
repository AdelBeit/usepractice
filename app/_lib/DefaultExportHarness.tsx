"use client";

import { createElement } from "react";
import type { ComponentType } from "react";
import type { UserModule } from "./user-module";

// For a problem with no harness of its own: the result is whatever the entry file exports as default.
export default function DefaultExportHarness({ userModule }: { userModule: UserModule }) {
  const exported = userModule.default;
  const isComponent = typeof exported === "function" || (typeof exported === "object" && exported !== null && "$$typeof" in exported);
  if (!isComponent) throw new Error("The entry file must export a component as its default export.");
  return createElement(exported as ComponentType);
}
