import { downloadLazyFile, serveLazyFiles } from "./lazy-files";
import { loopGuard, resetLoopGuard } from "./loop-guard";
import type { SplitFiles } from "./runner-types";
import { RUNTIME_MODULES } from "./runtime-modules";
import { resetTests } from "./test-runner";
import type { UserModule } from "./user-module";

type Require = (id: string) => unknown;

function requireModule(id: string) {
  if (!Object.hasOwn(RUNTIME_MODULES, id)) throw new Error(`Cannot find module '${id}'`);
  return RUNTIME_MODULES[id];
}

function run(text: string, require: Require): UserModule {
  const moduleObject: { exports: UserModule } = { exports: {} };
  new Function("require", "module", "exports", "__loopGuard", text)(require, moduleObject, moduleObject.exports, loopGuard);
  return moduleObject.exports;
}

// Lets the built files require each other. Each one runs once, and a lazy one only after its download.
function requireFrom({ shared, lazy }: SplitFiles): Require {
  const loaded = new Map<string, UserModule>();
  const downloads = new Map<string, Promise<UserModule>>();

  function load(name: string, text: string) {
    const exports = run(text, require);
    loaded.set(name, exports);
    return exports;
  }

  function download(name: string) {
    const current = downloads.get(name);
    if (current) return current;
    const next = downloadLazyFile(name).then((text) => load(name, text));
    downloads.set(name, next);
    // A failed download can be tried again.
    next.catch(() => downloads.delete(name));
    return next;
  }

  function require(id: string): unknown {
    const name = id.replace("./", "");
    if (loaded.has(name)) return loaded.get(name);
    if (Object.hasOwn(shared, name)) return load(name, shared[name]);
    // The built code reads this inside a promise, which waits for anything that has a `then`.
    if (Object.hasOwn(lazy, name)) return { then: (...callbacks: Parameters<Promise<UserModule>["then"]>) => download(name).then(...callbacks) };
    return requireModule(id);
  }
  return require;
}

export function evaluateModule(text: string, split?: SplitFiles): UserModule {
  resetLoopGuard();
  resetTests();
  if (!split) return run(text, requireModule);
  serveLazyFiles(split.lazy);
  return run(text, requireFrom(split));
}
