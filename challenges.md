# Project challenges

> For each challenge, write a concise first-person STAR story for interview preparation. State the context and goal, then explain the options considered, the chosen approach, and why. Include a concrete outcome or lesson, and mark ongoing work accurately. Use **Situation:**, **Task:**, **Action:**, and **Result:**. Keep it easy to scan and grounded in what actually happened.

## Improving problem descriptions with AI

**Situation:** The practice descriptions were intentionally short, but some were hard to follow.

**Task:** Improve clarity across the problem set without manually rewriting every description or losing requirements.

**Action:** I developed an AI prompt that organizes each problem around its behavior while keeping it concise. I then built an **AI eval** to check the rewrites. A deterministic script captures the original and current descriptions by problem, and the eval directs AI to compare them one at a time. I use findings to improve the prompt and eval as the work progresses.

**Result:** The snapshot and eval workflow is in place. An early comparison caught a rewrite that didn’t explicitly say to pass the **trimmed text** to `onSave`. The broader rewrite and evaluation are still in progress.
