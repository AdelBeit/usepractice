# Project challenges

> For each challenge, write a concise first-person STAR story for interview preparation. State the context and goal, then explain the options considered, the chosen approach, and why. Include a concrete outcome or lesson, and mark ongoing work accurately. Use **Situation:**, **Task:**, **Action:**, and **Result:**. Keep it easy to scan and grounded in what actually happened.

## Improving problem descriptions with AI

**Situation:** The practice descriptions were intentionally short, but some were hard to follow.

**Task:** Improve clarity across the problem set without manually rewriting every description or losing requirements.

**Action:** I developed an AI prompt that organizes each problem around its behavior while keeping it concise. I then built an **AI eval** to check the rewrites. A deterministic script captures the original and current descriptions by problem, and the eval directs AI to compare them one at a time. I use findings to improve the prompt and eval as the work progresses.

**Result:** The snapshot and eval workflow is in place. An early comparison caught a rewrite that didn’t explicitly say to pass the **trimmed text** to `onSave`. The broader rewrite and evaluation are still in progress.

## Keeping shortcut behavior and labels in sync

**Situation:** Shortcut handling and displayed labels were defined in separate places, making them easy to change out of sync.

**Task:** Make app-owned shortcuts easier to maintain across the editor, menus, and help.

**Action:** I chose shared definitions for page-wide key matching and labels, editor tab switching, Settings menu keys, and file-tree help. I kept component-specific actions with their components and checked the flows manually.

**Result:** PR #48 was merged. All 118 tests passed, and manual checks in Brave on Windows covered the palette, formatting, tab switching, Settings, and file navigation. A real Mac and F2 on a renamable file were not checked.

## Fixing a Settings menu crash

**Situation:** Opening Settings crashed the problem page because the Change theme command had no shortcut and the menu assumed one existed.

**Task:** Restore the menu while preserving its keyboard actions.

**Action:** I guarded the missing shortcut and added a regression check that opens Settings and selects Change theme.

**Result:** PR #42 was merged. The regression check passed, and later manual testing confirmed the Settings menu and its theme shortcut worked.

## Restacking pull requests after a merge

**Situation:** After the earlier stack was merged, five remaining PR branches still contained the old stack history.

**Task:** Put the remaining PRs on current `main` while preserving their separate changes and order.

**Action:** I rebased each branch onto the updated predecessor, compared the combined files with the original stack, and updated the remote branches together using explicit force-with-lease checks.

**Result:** PRs #42–46 formed a new stack on `main`, with the combined file contents unchanged. The stack was subsequently merged.

## Improving tooltip contrast

**Situation:** A new hover tooltip background reduced the contrast of some syntax colors, especially on One Dark Pro.

**Task:** Improve text readability across the built-in themes while keeping the distinct tooltip background.

**Action:** I adjusted the tooltip text colors and checked calculated contrast across themes. That check also revealed low contrast for ordinary text on Solarized Light, which I adjusted too.

**Result:** PR #43 was merged. The calculated contrast check passed, though the updated tooltip colors were not visually checked in a browser during this chat. The test was later removed as part of the requested test reduction.

## Choosing which new tests to keep

**Situation:** The PR stack added many tests, and I wanted a smaller set focused on the most useful coverage.

**Task:** Retain five of the newly added test cases and remove the rest.

**Action:** I kept checks for the Settings crash, platform modifier handling across three simulated platforms, and error underlines. I preserved the tests that predated the stack.

**Result:** PR #46 was merged. The full suite passed with 118 tests on retry. An existing TypeScript worker test failed once and then passed in isolation and on the full rerun.
