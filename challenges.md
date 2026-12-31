# Project challenges

> For each challenge, write a concise first-person STAR story for interview preparation. State the context and goal, then explain the options considered, the chosen approach, and why. Include a concrete outcome or lesson, and mark ongoing work accurately. Use **Situation:**, **Task:**, **Action:**, and **Result:**. Keep it easy to scan and grounded in what actually happened.

## Improving problem descriptions with AI

**Situation:** The practice descriptions were intentionally short, but some were hard to follow.

**Task:** Improve clarity across the problem set without manually rewriting every description or losing requirements.

**Action:** I developed an AI prompt that organizes each problem around its behavior while keeping it concise. I then built an **AI eval** to check the rewrites. A deterministic script captures the original and current descriptions by problem, and the eval directs AI to compare them one at a time. I use findings to improve the prompt and eval as the work progresses.

**Result:** The snapshot and eval workflow is in place. An early comparison caught a rewrite that didn’t explicitly say to pass the **trimmed text** to `onSave`. The broader rewrite and evaluation are still in progress.

## Designing a reusable shortcut system

**Situation:** The practice editor needed keyboard shortcuts across many components, and I expected to keep adding more.

**Task:** Design shortcuts so that adding one is cheap, and its behavior and displayed label can't drift apart.

**Action:** I centralized shortcuts in two shared parts. One list defines each command: its name, its keys and when they apply. One registry tracks which commands the current page can run. A component registers a handler for a command when it appears and is removed when it goes away, so it never deals with keyboard events itself. A single page-wide listener matches each key press against the list and runs the registered handler. The command palette, help screen and tooltips read the same list, so they always show the real keys. Having one entry point also made page-wide rules simple: a dialog can block every shortcut except the one that closes it.

**Result:** Adding a shortcut takes one entry in the list and one registration in the component that handles it. The help screen picks it up automatically, and components stay free of key-handling code.
