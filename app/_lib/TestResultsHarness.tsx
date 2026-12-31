"use client";

import { useEffect, useRef, useState } from "react";
import { resetFakeData } from "./fake-server";
import { runTests } from "./test-runner";
import type { TestResult } from "./test-runner";
import { cleanup, setTestStage } from "./testing-library-react";
import { useFakeServer } from "./useFakeServer";

const MARKS = { passed: "\u2713", failed: "\u2717", todo: "\u25CB" };

// For a problem whose entry file is a test file: runs the tests against the fake server and lists the results.
export default function TestResultsHarness() {
  const ready = useFakeServer();
  const stage = useRef<HTMLDivElement>(null);
  const [results, setResults] = useState<TestResult[]>([]);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!ready) return;
    let stopped = false;
    setTestStage(stage.current);
    void (async () => {
      for await (const result of runTests(resetFakeData)) {
        if (stopped) return;
        setResults((current) => [...current, result]);
      }
      if (!stopped) setDone(true);
    })();
    return () => {
      stopped = true;
      cleanup();
      setTestStage(null);
    };
  }, [ready]);

  const count = (status: TestResult["status"]) => results.filter((result) => result.status === status).length;
  return (
    <div className="flex flex-col gap-3">
      <p role="status">{done ? `${count("passed")} passed, ${count("failed")} failed, ${count("todo")} to write` : "Running the tests..."}</p>
      <ul className="flex flex-col gap-2">
        {results.map(({ name, status, error }, index) => (
          <li key={index}>
            <span className={status === "failed" ? "text-(--error)" : undefined}>
              <span aria-hidden="true">{MARKS[status]}</span> {name} <span className="sr-only">({status})</span>
            </span>
            {error ? <pre className="mt-1 overflow-x-auto whitespace-pre-wrap rounded border border-(--error)/50 bg-(--error)/10 p-3 text-sm">{error}</pre> : null}
          </li>
        ))}
      </ul>
      {/* Clipped instead of hidden, because queries by role skip hidden elements. */}
      <div ref={stage} className="relative h-0 overflow-hidden" />
    </div>
  );
}
