// The part of Vitest that learner code can use. The editor reads this file as the types of "vitest".
import type { ExpectStatic } from "@vitest/expect";

type Run = () => void | Promise<void>;
type TestApi = {
  (name: string, run: Run): void;
  skip: (name: string, run?: Run) => void;
  todo: (name: string) => void;
};

export const describe: (name: string, define: () => void) => void;
export const it: TestApi;
export const test: TestApi;
export const beforeEach: (run: Run) => void;
export const afterEach: (run: Run) => void;
export const expect: ExpectStatic;
