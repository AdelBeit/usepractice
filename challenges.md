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

## Resetting saved work when a problem's starter changes

**Situation:** Learners' edits are saved in their browser. When a problem's starter files changed after a deploy, saved files and new starter files could mix, and files added later never reached learners who already had saved work.

**Task:** Make a changed starter reach everyone without leaving a broken mix of old and new files.

**Action:** I weighed remembering deleted starter files, VS Code-style overrides, a three-way merge, and forking once, then chose the simplest rule: when a problem's starter changes, its saved files reset to the new starter. An agent built it with a 32-bit FNV-1a fingerprint of each problem's starter, stored per problem. I asked what the alternatives to that hash were and accepted the tiny collision risk, since SHA-256 is async and the snapshot code is synchronous. I also checked that one changed starter does not wipe other problems, which it does not because the fingerprint is per problem.

**Result:** PR #73 was merged with 3 unit tests. On production I faked an old fingerprint: after a reload the editor showed the new starter, and the next edit cleared the old text. A real starter change in production was not tested, and the unchanged-starter case is covered only by unit tests.

## Switching sets from the command palette

**Situation:** The command palette only searched problems in the current set, so there was no quick way to reach another set.

**Task:** Let a learner switch sets from the palette without crowding it.

**Action:** I first wanted to search every problem in every set, then chose "Change set: <name>" commands instead: one row per set, a single step, with the current set hidden. When I asked whether the code for those rows belonged in the palette file, I compared leaving it, extracting the row builders, and making every command return its own rows. I judged the last one overkill. I had the theme and set row builders and their handlers extracted as four one-change PRs so each was quick to review. Agents wrote the code; I chose the design and the PR split.

**Result:** PR #74 was merged and checked in the browser: on a drill page the palette listed only the other set. PRs #76 to #79 were merged with no behavior change.

## Shipping a large change as a reviewable stack

**Situation:** Turning the drills and a code-input problem into the new problem format was too big to review as one PR.

**Task:** Ship it as small, ordered PRs I could review one at a time.

**Action:** I set the rules: one feature per PR, a linear stack, few tests, and no force push unless I say so. I allowed one rebase and force push to remove a commit that appeared in two PRs. When I asked for new work on the latest main, the agent runs started in parallel in separate worktrees. I stopped them and had the work redone one PR at a time in the main worktree.

**Result:** PRs #57 to #70 merged as stack #66 on 2026-12-23. The lesson was to state the sequencing explicitly whenever I hand work to agents.

## Acting on a risk review of the stack

**Situation:** After the drills stack was built, I had a risk-analysis agent review it for parts that needed a human look.

**Task:** Decide which findings were worth fixing before merging, without bundling them into the existing PRs.

**Action:** I picked three and gave each its own PR. #68: the server-rendered page showed the default file name instead of the starter's file names until the browser loaded. #69: a default export wrapped in `memo` or `forwardRef` now counts as a component, and I kept that approach and its tests. #70: I replaced the code input's Submit button with a status line that reads Valid or Invalid and changes only when completion fires. I also asked whether a CI check would catch a broken drill.

**Result:** PRs #68 to #70 were merged. For #68 the server HTML contained `user-code.tsx` six times before the fix and zero times after. PR #71 later added CI that runs lint, type check and tests. The Vercel build still runs separately, and CI has no build step.

## Building a solution's file map on the server

**Situation:** The solution preview built its file map with `useState(() => Object.fromEntries(...))`, a pattern I kept seeing and did not understand.

**Task:** Understand why, and avoid extra preview rebuilds.

**Action:** I asked about defining it above the component or passing it from the server. The preview rebuilds only when the `files` object's identity changes, so the map had to stay stable. I chose to build it on the server and pass it in as a prop, and I had that PR redone and the PRs above it restacked one at a time.

**Result:** The redo was merged as part of the drills stack.
