"use client";

import { useState } from "react";
import { mockApi } from "./mock-api";

export function ApiControls() {
  const [delayMs, setDelayMs] = useState(mockApi.config.delayMs);
  const [failAlways, setFailAlways] = useState(mockApi.config.failAlways);
  return (
    <fieldset className="mb-6 flex flex-wrap items-center gap-3 rounded border border-current/20 p-3 text-sm">
      <legend className="px-1 opacity-70">Fake API</legend>
      <label className="flex items-center gap-1">
        Delay
        <select
          value={delayMs}
          onChange={(e) => {
            const value = Number(e.target.value);
            setDelayMs(value);
            mockApi.configure({ delayMs: value });
          }}
        >
          <option value={0}>0 ms</option>
          <option value={600}>600 ms</option>
          <option value={1500}>1500 ms</option>
          <option value={4000}>4000 ms</option>
        </select>
      </label>
      <button type="button" onClick={() => mockApi.configure({ failNext: 1 })}>
        Fail next request
      </button>
      <label className="flex items-center gap-1">
        <input
          type="checkbox"
          checked={failAlways}
          onChange={(e) => {
            setFailAlways(e.target.checked);
            mockApi.configure({ failAlways: e.target.checked });
          }}
        />
        Fail every request
      </label>
    </fieldset>
  );
}
