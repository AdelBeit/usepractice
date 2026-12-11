import { loopGuard, resetLoopGuard } from "./loop-guard";
import { RUNTIME_MODULES } from "./runtime-modules";
import type { UserModule } from "./user-module";

function requireModule(id: string) {
  if (!Object.hasOwn(RUNTIME_MODULES, id)) throw new Error(`Cannot find module '${id}'`);
  return RUNTIME_MODULES[id];
}

export function evaluateModule(text: string): UserModule {
  resetLoopGuard();
  const moduleObject: { exports: UserModule } = { exports: {} };
  new Function("require", "module", "exports", "__loopGuard", text)(requireModule, moduleObject, moduleObject.exports, loopGuard);
  return moduleObject.exports;
}
