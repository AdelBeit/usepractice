import { chai, JestAsymmetricMatchers, JestChaiExpect, JestExtend } from "@vitest/expect";
import type { ExpectStatic } from "@vitest/expect";
import { cleanup } from "./testing-library-react";

type Run = () => void | Promise<void>;
type Hooks = { before: Run[]; after: Run[] };
type TestCase = { name: string; run: Run | null; scopes: Hooks[] };
export type TestResult = { name: string; status: "passed" | "failed" | "todo"; error?: string };

const TEST_TIMEOUT_MS = 15_000;

let tests: TestCase[] = [];
let scopes: Hooks[] = [];
let names: string[] = [];

function describe(name: string, define: () => void) {
  const outer = { scopes, names };
  scopes = [...scopes, { before: [], after: [] }];
  names = [...names, name];
  try {
    define();
  } finally {
    ({ scopes, names } = outer);
  }
}

function add(name: string, run: Run | null) {
  tests.push({ name: [...names, name].join(" > "), run, scopes });
}

const it = Object.assign((name: string, run: Run) => add(name, run), {
  skip: (name: string) => add(name, null),
  todo: (name: string) => add(name, null),
});

chai.use(JestExtend);
chai.use(JestChaiExpect);
chai.use(JestAsymmetricMatchers);

// What learner code gets for `import ... from "vitest"`. The real one only runs in Node.
export const vitest = {
  describe,
  it,
  test: it,
  beforeEach: (run: Run) => void scopes.at(-1)?.before.push(run),
  afterEach: (run: Run) => void scopes.at(-1)?.after.push(run),
  expect: chai.expect as unknown as ExpectStatic,
};

// Call before evaluating learner code, which adds its tests while it loads.
export function resetTests() {
  tests = [];
  scopes = [{ before: [], after: [] }];
  names = [];
}

async function withTimeout(run: Run) {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`This test took longer than ${TEST_TIMEOUT_MS / 1000} seconds.`)), TEST_TIMEOUT_MS);
  });
  try {
    await Promise.race([run(), timeout]);
  } finally {
    clearTimeout(timer);
  }
}

async function runTest({ name, run, scopes: hooks }: TestCase, reset: () => void): Promise<TestResult> {
  if (!run) return { name, status: "todo" };
  let result: TestResult = { name, status: "passed" };
  reset();
  try {
    await withTimeout(async () => {
      for (const hook of hooks.flatMap(({ before }) => before)) await hook();
      await run();
    });
  } catch (error) {
    result = { name, status: "failed", error: error instanceof Error ? error.message : String(error) };
  }
  try {
    for (const hook of hooks.flatMap(({ after }) => after)) await hook();
  } catch (error) {
    result = { name, status: "failed", error: `afterEach: ${error instanceof Error ? error.message : String(error)}` };
  }
  cleanup();
  return result;
}

// One at a time, since they share the page and the fake API. `reset` runs before each one.
export async function* runTests(reset: () => void) {
  for (const test of [...tests]) yield await runTest(test, reset);
}
