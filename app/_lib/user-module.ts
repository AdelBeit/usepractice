import { createElement } from "react";
import type { ComponentType, ReactElement } from "react";

export type UserModule = Record<string, unknown>;

export function renderExport<Props extends object>(userModule: UserModule, name: string, props: Props): ReactElement {
  if (!(name in userModule)) throw new Error(`user-code.tsx must export ${name}`);
  return createElement(userModule[name] as ComponentType<Props>, props);
}

export function exported<Value>(userModule: UserModule, name: string): Value {
  if (!(name in userModule)) throw new Error(`user-code.tsx must export ${name}`);
  return userModule[name] as Value;
}
